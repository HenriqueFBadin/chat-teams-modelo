const botbuilder = require("botbuilder");
const Utilities = require("@microsoft/teams-ai");

function sayCommand(feedbackLoopEnabled = false) {
  return async (context, _state, data) => {
    if (!data.response?.content) {
      return "";
    }
    const isTeamsChannel = context.activity.channelId === botbuilder.Channels.Msteams;
    let content = "";
    let result = undefined;
    try {
      result = JSON.parse(data.response.content);
    } catch (error) {
      console.error(`Response is not valid json, send the raw text. error: ${error}`);
      await context.sendActivity({
        type: botbuilder.ActivityTypes.Message,
        text: data.response.content,
        ...(isTeamsChannel ? { channelData: { feedbackLoopEnabled } } : {}),
        entities: [
          {
            type: "https://schema.org/Message",
            "@type": "Message",
            "@context": "https://schema.org",
            "@id": "",
            additionalType: ["AIGeneratedContent"],
          },
        ],
      });
      return "";
    }

    console.log("[SAY] Parsed JSON?", !!result);
    if (result?.results?.[0]?.citationTitle) {
      console.log("[SAY] Will render citation:", result.results[0].citationTitle);
    } else {
      console.log("[SAY] No citation in reply (general/disclaimer path).");
    }

    // If the response from AI includes citations, those citations will be parsed and added to the SAY command.
    let citations = [];
    let position = 1;
    if (result.results && result.results.length > 0) {
      console.log("[SAY] results length:", result.results.length);
      result.results.forEach((contentItem) => {
        if (contentItem.citationTitle && contentItem.citationTitle.length > 0) {
          const clientCitation = {
            "@type": "Claim",
            position: position,
            appearance: {
              "@type": "DigitalDocument",
              name: contentItem.citationTitle || `Document #${position}`,
              url: contentItem.citationUrl,
              abstract: Utilities.Utilities.snippet(contentItem.citationContent, 500),
            },
          };
          content += `${contentItem.answer}[${position}]<br>`;
          position++;
          citations.push(clientCitation);
        } else {
          content += `${contentItem.answer}<br>`;
        }
      });
    } else {
      content = data.response.content;
    }

    if (isTeamsChannel) {
      content = content.split("\n").join("<br>");
    }
    // If there are citations, modify the content so that the sources are numbers instead of [doc1], [doc2], etc.
    const contentText =
      citations.length < 1 ? content : Utilities.Utilities.formatCitationsResponse(content);
    // If there are citations, filter out the citations unused in content.
    const referencedCitations =
      citations.length > 0
        ? Utilities.Utilities.getUsedCitations(contentText, citations)
        : undefined;
    await context.sendActivity({
      type: botbuilder.ActivityTypes.Message,
      text: contentText,
      ...(isTeamsChannel ? { channelData: { feedbackLoopEnabled } } : {}),
      entities: [
        {
          type: "https://schema.org/Message",
          "@type": "Message",
          "@context": "https://schema.org",
          "@id": "",
          additionalType: ["AIGeneratedContent"],
          ...(referencedCitations ? { citation: referencedCitations } : {}),
        },
      ],
    });
    return "";
  };
}
module.exports = {
  sayCommand,
};
