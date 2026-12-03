import { google } from "googleapis";
import axios from "axios";

const uploadImageToLinkedIn = async ({ accessToken, personUrn, imageUrl }) => {
  // 1. Register image upload with LinkedIn Assets API
  const registerRes = await axios.post(
    "https://api.linkedin.com/v2/assets?action=registerUpload",
    {
      registerUploadRequest: {
        recipes: ["urn:li:digitalmediaRecipe:feedshare-image"],
        owner: personUrn,
        serviceRelationships: [
          {
            relationshipType: "OWNER",
            identifier: "urn:li:userGeneratedContent",
          },
        ],
      },
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
      },
    }
  );

  const uploadUrl =
    registerRes.data.value.uploadMechanism[
      "com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest"
    ].uploadUrl;
  const assetUrn = registerRes.data.value.asset;

  // 2. Download binary image from Cloudinary / HTTPS URL
  const imageResponse = await axios.get(imageUrl, {
    responseType: "arraybuffer",
  });

  // 3. Upload binary buffer to LinkedIn's upload URL
  await axios.put(uploadUrl, imageResponse.data, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": imageResponse.headers["content-type"] || "image/jpeg",
    },
    maxBodyLength: Infinity,
  });

  return assetUrn;
};

export const executeApprovedAction = async ({ user, pendingAction }) => {
  const payload = pendingAction?.payload || {};
  const resolvedTool =
    pendingAction?.tool ||
    pendingAction?.type ||
    pendingAction?.toolName ||
    (payload.text !== undefined
      ? "linkedin_publish"
      : payload.imageUrl || payload.image_url || payload.caption
      ? "instagram_publish"
      : payload.to || payload.subject
      ? "gmail_send"
      : undefined);

  if (resolvedTool === "gmail_send") {
    if (!user.integrations?.google?.connected) {
      throw new Error("Google account is disconnected.");
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    oauth2Client.setCredentials({
      access_token: user.integrations.google.accessToken,
      refresh_token: user.integrations.google.refreshToken,
      expiry_date: user.integrations.google.expiryDate,
    });

    const gmail = google.gmail({ version: "v1", auth: oauth2Client });

    const rawLines = [
      `To: ${payload.to}`,
      `Subject: ${payload.subject}`,
      "Content-Type: text/plain; charset=utf-8",
      "",
      payload.body,
    ];
    const encodedMessage = Buffer.from(rawLines.join("\r\n"))
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    await gmail.users.messages.send({
      userId: "me",
      requestBody: { raw: encodedMessage },
    });

    return {
      success: true,
      message: `Email sent successfully to ${payload.to}.`,
    };
  }

  if (resolvedTool === "instagram_publish") {
    const ig = user.integrations?.instagram;
    if (!ig?.connected || !ig.igUserId || !ig.accessToken) {
      throw new Error("Instagram account is disconnected.");
    }

    const imageUrl = payload.imageUrl || payload.image_url;
    if (!imageUrl) {
      throw new Error("Missing image URL for Instagram post.");
    }

    // Step 1: Create IG Media Container
    const containerRes = await axios.post(
      `https://graph.facebook.com/v21.0/${ig.igUserId}/media`,
      null,
      {
        params: {
          image_url: imageUrl,
          caption: payload.caption || "",
          access_token: ig.accessToken,
        },
      }
    );

    const creationId = containerRes.data.id;

    // Step 2: Publish Media Container
    const publishRes = await axios.post(
      `https://graph.facebook.com/v21.0/${ig.igUserId}/media_publish`,
      null,
      {
        params: {
          creation_id: creationId,
          access_token: ig.accessToken,
        },
      }
    );

    return {
      success: true,
      postId: publishRes.data.id,
      message: `Published to Instagram (@${ig.username})! Post ID: ${publishRes.data.id}`,
    };
  }

  if (resolvedTool === "linkedin_publish") {
    const li = user.integrations?.linkedin;
    if (!li?.connected || !li.personUrn || !li.accessToken) {
      throw new Error("LinkedIn account is disconnected.");
    }

    const postText = payload.text || "";
    const imageUrl = payload.imageUrl || payload.image_url || "";
    if (!postText.trim() && !imageUrl) {
      throw new Error("LinkedIn post cannot be empty.");
    }

    let mediaAssetUrn = null;
    if (imageUrl) {
      mediaAssetUrn = await uploadImageToLinkedIn({
        accessToken: li.accessToken,
        personUrn: li.personUrn,
        imageUrl,
      });
    }

    const shareContent = mediaAssetUrn
      ? {
          shareCommentary: { text: postText },
          shareMediaCategory: "IMAGE",
          media: [
            {
              status: "READY",
              media: mediaAssetUrn,
            },
          ],
        }
      : {
          shareCommentary: { text: postText },
          shareMediaCategory: "NONE",
        };

    const publishRes = await axios.post(
      "https://api.linkedin.com/v2/ugcPosts",
      {
        author: li.personUrn,
        lifecycleState: "PUBLISHED",
        specificContent: {
          "com.linkedin.ugc.ShareContent": shareContent,
        },
        visibility: {
          "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
        },
      },
      {
        headers: {
          Authorization: `Bearer ${li.accessToken}`,
          "Content-Type": "application/json",
          "X-Restli-Protocol-Version": "2.0.0",
        },
      }
    );

    const postId = publishRes.headers["x-restli-id"] || publishRes.data?.id || "published";

    return {
      success: true,
      postId,
      message: `Published to LinkedIn (${li.name})! Post URN: ${postId}`,
    };
  }

  throw new Error(`Unknown action tool: ${resolvedTool}`);
};