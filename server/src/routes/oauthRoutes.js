import express from "express";
import { google } from "googleapis";
import axios from "axios";
import User from "../models/User.js";
import { verifyFirebaseToken } from "../middleware/authMiddleware.js";

const router = express.Router();

const createGoogleOAuthClient = () => {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI || "http://localhost:5000/api/oauth/google/callback"
  );
};

// GET /api/oauth/status
router.get("/status", verifyFirebaseToken, async (req, res) => {
  const { google: g, instagram: ig, linkedin: li } = req.user.integrations || {};
  res.json({
    google: {
      connected: Boolean(g?.connected),
      email: g?.email || "",
    },
    instagram: {
      connected: Boolean(ig?.connected),
      username: ig?.username || "",
    },
    linkedin: {
      connected: Boolean(li?.connected),
      name: li?.name || "",
      enabled: true,
    },
  });
});

// GET /api/oauth/google/url
router.get("/google/url", verifyFirebaseToken, (req, res) => {
  try {
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      return res.status(500).json({
        message: "Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET in server/.env",
      });
    }

    const oauth2Client = createGoogleOAuthClient();
    const scopes = [
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/gmail.send",
      "https://www.googleapis.com/auth/calendar.events",
    ];

    const url = oauth2Client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: scopes,
      state: req.user._id.toString(),
    });

    res.json({ url });
  } catch (error) {
    console.error("Google OAuth URL Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// GET /api/oauth/google/callback
router.get("/google/callback", async (req, res) => {
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const { code, state: userId, error: oauthError } = req.query;

  if (oauthError) {
    console.error("Google OAuth Denied/Error:", oauthError);
    return res.redirect(`${clientUrl}/?oauth=google_error&reason=${encodeURIComponent(oauthError)}`);
  }

  if (!code || !userId) {
    console.error("Google OAuth Callback missing code or state:", req.query);
    return res.redirect(`${clientUrl}/?oauth=google_error&reason=missing_code`);
  }

  try {
    const oauth2Client = createGoogleOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    let connectedEmail = "";
    try {
      const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
      const { data: profile } = await oauth2.userinfo.get();
      connectedEmail = profile?.email || "";
    } catch (profileErr) {
      console.warn("Could not fetch Google userinfo email:", profileErr.message);
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.redirect(`${clientUrl}/?oauth=google_error&reason=user_not_found`);
    }

    user.integrations = user.integrations || {};
    user.integrations.google = {
      connected: true,
      email: connectedEmail || user.email,
      accessToken: tokens.access_token || "",
      refreshToken: tokens.refresh_token || user.integrations?.google?.refreshToken || "",
      expiryDate: tokens.expiry_date || 0,
    };

    user.markModified("integrations");
    await user.save();

    console.log(`Google OAuth connected successfully for user ${user._id} (${user.integrations.google.email})`);
    return res.redirect(`${clientUrl}/?oauth=google_success`);
  } catch (error) {
    console.error("Google OAuth Callback Token Exchange Error:", error.response?.data || error.message);
    return res.redirect(
      `${clientUrl}/?oauth=google_error&reason=${encodeURIComponent(error.message)}`
    );
  }
});

// GET /api/oauth/instagram/url
router.get("/instagram/url", verifyFirebaseToken, (req, res) => {
  if (!process.env.META_APP_ID || !process.env.META_APP_SECRET) {
    return res.status(500).json({
      message: "Missing META_APP_ID or META_APP_SECRET in server/.env",
    });
  }

  const appId = process.env.META_APP_ID;
  const redirectUri = encodeURIComponent(
    process.env.META_REDIRECT_URI || "http://localhost:5000/api/oauth/instagram/callback"
  );
  const scope = encodeURIComponent(
    "instagram_basic,instagram_content_publish,pages_show_list,pages_read_engagement,business_management"
  );
  const state = req.user._id.toString();

  const url = `https://www.facebook.com/v21.0/dialog/oauth?client_id=${appId}&redirect_uri=${redirectUri}&scope=${scope}&response_type=code&state=${state}`;
  res.json({ url });
});

// GET /api/oauth/instagram/callback
router.get("/instagram/callback", async (req, res) => {
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const { code, state: userId, error: oauthError } = req.query;

  if (oauthError) {
    console.error("Instagram OAuth Denied:", oauthError);
    return res.redirect(`${clientUrl}/?oauth=instagram_error&reason=${encodeURIComponent(oauthError)}`);
  }

  if (!code || !userId) {
    console.error("Instagram OAuth Missing code/state:", req.query);
    return res.redirect(`${clientUrl}/?oauth=instagram_error`);
  }

  try {
    const redirectUri =
      process.env.META_REDIRECT_URI || "http://localhost:5000/api/oauth/instagram/callback";

    const shortTokenRes = await axios.get(
      "https://graph.facebook.com/v21.0/oauth/access_token",
      {
        params: {
          client_id: process.env.META_APP_ID,
          client_secret: process.env.META_APP_SECRET,
          redirect_uri: redirectUri,
          code,
        },
      }
    );

    const longTokenRes = await axios.get(
      "https://graph.facebook.com/v21.0/oauth/access_token",
      {
        params: {
          grant_type: "fb_exchange_token",
          client_id: process.env.META_APP_ID,
          client_secret: process.env.META_APP_SECRET,
          fb_exchange_token: shortTokenRes.data.access_token,
        },
      }
    );

    const longLivedUserToken = longTokenRes.data.access_token;

    const pagesRes = await axios.get(
      "https://graph.facebook.com/v21.0/me/accounts",
      {
        params: {
          fields:
            "id,name,access_token,instagram_business_account{id,username},connected_instagram_account{id,username}",
          access_token: longLivedUserToken,
        },
      }
    );

    console.log("Meta /me/accounts response:", JSON.stringify(pagesRes.data, null, 2));

    const pages = pagesRes.data.data || [];
    const pageWithIg = pages.find(
      (page) => page.instagram_business_account?.id || page.connected_instagram_account?.id
    );

    if (!pageWithIg) {
      console.error("No Instagram Business/Creator account found on returned pages:", pages);
      return res.redirect(`${clientUrl}/?oauth=instagram_no_business_account`);
    }

    const igAccount =
      pageWithIg.instagram_business_account || pageWithIg.connected_instagram_account;

    const user = await User.findById(userId);
    if (!user) {
      console.error("Instagram OAuth user not found for ID:", userId);
      return res.redirect(`${clientUrl}/?oauth=instagram_error`);
    }

    user.integrations = user.integrations || {};
    user.integrations.instagram = {
      connected: true,
      igUserId: igAccount.id,
      username: igAccount.username || pageWithIg.name,
      accessToken: pageWithIg.access_token || longLivedUserToken,
    };

    user.markModified("integrations");
    await user.save();

    console.log(
      `Instagram OAuth connected successfully for user ${user._id} (@${user.integrations.instagram.username})`
    );
    return res.redirect(`${clientUrl}/?oauth=instagram_success`);
  } catch (error) {
    console.error("Instagram OAuth Callback Error:", error.response?.data || error.message);
    return res.redirect(`${clientUrl}/?oauth=instagram_error`);
  }
});

// GET /api/oauth/linkedin/url
router.get("/linkedin/url", verifyFirebaseToken, (req, res) => {
  if (!process.env.LINKEDIN_CLIENT_ID || !process.env.LINKEDIN_CLIENT_SECRET) {
    return res.status(500).json({
      message: "Missing LINKEDIN_CLIENT_ID or LINKEDIN_CLIENT_SECRET in server/.env",
    });
  }

  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const redirectUri = encodeURIComponent(
    process.env.LINKEDIN_REDIRECT_URI || "http://localhost:5000/api/oauth/linkedin/callback"
  );
  const scope = encodeURIComponent("openid profile w_member_social");
  const state = req.user._id.toString();

  const url = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}&scope=${scope}`;
  res.json({ url });
});

// GET /api/oauth/linkedin/callback
router.get("/linkedin/callback", async (req, res) => {
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const { code, state: userId, error: oauthError, error_description } = req.query;

  if (oauthError) {
    console.error("LinkedIn OAuth Denied:", oauthError, error_description);
    return res.redirect(
      `${clientUrl}/?oauth=linkedin_error&reason=${encodeURIComponent(error_description || oauthError)}`
    );
  }

  if (!code || !userId) {
    console.error("LinkedIn OAuth Missing code/state:", req.query);
    return res.redirect(`${clientUrl}/?oauth=linkedin_error&reason=missing_code`);
  }

  try {
    const redirectUri =
      process.env.LINKEDIN_REDIRECT_URI || "http://localhost:5000/api/oauth/linkedin/callback";

    // Exchange authorization code for access token
    const params = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: process.env.LINKEDIN_CLIENT_ID,
      client_secret: process.env.LINKEDIN_CLIENT_SECRET,
      redirect_uri: redirectUri,
    });

    const tokenRes = await axios.post(
      "https://www.linkedin.com/oauth/v2/accessToken",
      params.toString(),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const accessToken = tokenRes.data.access_token;
    const expiresInSec = tokenRes.data.expires_in || 5184000; // Default 60 days

    // Fetch OpenID Connect userinfo (sub = member ID, name = full name)
    const userinfoRes = await axios.get("https://api.linkedin.com/v2/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    const { sub, name, given_name, family_name } = userinfoRes.data;
    if (!sub) {
      return res.redirect(`${clientUrl}/?oauth=linkedin_error&reason=missing_member_sub`);
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.redirect(`${clientUrl}/?oauth=linkedin_error&reason=user_not_found`);
    }

    const displayName =
      name || [given_name, family_name].filter(Boolean).join(" ") || "LinkedIn Member";

    user.integrations = user.integrations || {};
    user.integrations.linkedin = {
      connected: true,
      personUrn: `urn:li:person:${sub}`,
      name: displayName,
      accessToken,
      tokenExpiresAt: new Date(Date.now() + expiresInSec * 1000),
    };

    user.markModified("integrations");
    await user.save();

    console.log(
      `LinkedIn OAuth connected successfully for user ${user._id} (${displayName} - urn:li:person:${sub})`
    );
    return res.redirect(`${clientUrl}/?oauth=linkedin_success`);
  } catch (error) {
    console.error("LinkedIn OAuth Callback Error:", error.response?.data || error.message);
    return res.redirect(
      `${clientUrl}/?oauth=linkedin_error&reason=${encodeURIComponent(
        error.response?.data?.error_description || error.message
      )}`
    );
  }
});

// POST /api/oauth/disconnect/:provider
router.post("/disconnect/:provider", verifyFirebaseToken, async (req, res) => {
  const { provider } = req.params;
  if (!["google", "instagram", "linkedin"].includes(provider)) {
    return res.status(400).json({ message: "Unsupported provider" });
  }

  req.user.integrations[provider] = { connected: false };
  req.user.markModified("integrations");
  await req.user.save();

  res.json({ success: true, provider });
});

export default router;