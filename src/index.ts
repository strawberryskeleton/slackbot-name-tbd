import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

(async () => {
    app.event('member_joined_channel', async ({ event, say }) => {
        if (event.channel === process.env.CHANNEL_ID) {
            await say(`Welcome dear <@${event.user}>!\n[rest of the welcome message tbd]`);
        }
    });

    const regex_pattern = /\b(tbd|in process|in progress|wip|todo|coming soon|soon|later)\b/i;

    // // This will match any message that contains "wip/tbd type phrases"
    // app.message(regex_pattern, async ({ message, client, logger }) => {
    //     if (message.subtype !== undefined) {
    //         return;
    //     };

    //     try {
    //         await client.reactions.add({
    //             channel: message.channel,
    //             timestamp: message.ts,
    //             name: 'tbd',
    //         });
    //     } catch (error) {
    //         if (getSlackErrorCode(error) !== 'already_reacted') {
    //             logger.error('Failed to add reaction:', error);
    //         }
    //     }

    // });

    app.message(regex_pattern, async ({ context, say }) => {
        // RegExp matches are inside of context.matches
        const greeting = context.matches[0];

        await say(`:tbd:`);
    });


    // The echo command simply echoes on command
    app.command('/echo', async ({ command, ack, respond }) => {
        // Acknowledge command request
        await ack();

        await respond(`${command.text}`);
    });

    // suggest-name takes suggestions for bot's name
    app.command('/suggest-name', async ({ command, ack, respond, client, logger }) => {
        // Acknowledge command request
        await ack();

        const entry = command.text.trim()

        await respond(`Logged name [${entry}]! Thinking about it...`);

        const canvasId = process.env.CANVAS_ID!;

        try {
            await client.canvases.edit({
                canvas_id: canvasId,
                changes: [{
                    operation: 'insert_at_end',
                    document_content: {
                        type: 'markdown',
                        markdown: `\n- <@${command.user_id}>: ${entry}`,
                    },
                }],
            });

            await client.chat.postEphemeral({
                channel: command.channel_id,
                user: command.user_id,
                text: `Added to the "Suggestions" canvas: "${entry}". Thanks!`,
            });

        } catch (error) {
            logger.error('Failed to update canvas:', error);
        }
    });

    await app.start(process.env.PORT || 3000);

    app.logger.info('tbd slack bot running now...')
})();


// function getSlackErrorCode(error: unknown): string | undefined {
//     if (typeof error === 'object' && error !== null && 'data' in error) {
//         const data = (error as { data?: unknown }).data;
//         if (typeof data === 'object' && data !== null && 'error' in data) {
//             return String((data as { error?: unknown }).error);
//         }
//     }
//     return undefined;
// }