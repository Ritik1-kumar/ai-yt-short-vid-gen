import axios from "axios";
import { inngest } from "./client";
import { createClient } from "@deepgram/sdk";
import { GenerateImageScript } from "@/configs/AiModel";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const ImagePromptScript = `Generate image prompt of {style} style with all details of each scene  for 30 seconds video : script : {script}
- Just Give specifing image prompt depends on the story line
- do not give camera angle image prompt
- Follow the Following schema and return JSON data (Max 4-5 Images)
-[
  {
    imagePrompt: '',
    sceneContent: '<Script Content>',
  }
]`;

export const helloWorld = inngest.createFunction(
  { id: "hello-world" },
  { event: "test/hello.world" },
  async ({ event, step }) => {
    await step.sleep("wait-a-moment", "1s");
    return { message: `Hello ${event.data.email}!` };
  }
);

const BASE_URL = "https://aigurulab.tech";
export const generateVideoData = inngest.createFunction(
  { id: "generate-video-data" },
  { event: "generate-video-data" },
  async ({ event, step }) => {
    const { script, topic, title, caption, videoStyle, voice, recordId } =
      event?.data;
    const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);

    try {
      // Update status to processing
      await step.run("UpdateStatusProcessing", async () => {
        await convex.mutation(api.videoData.UpdateVideoStatus, {
          recordId: recordId,
          status: "processing",
        });
      });

      // Generate audio file mp3
      const GenerateAudioFile = await step.run(
        "GenerateAudioFile",
        async () => {
          // Update status to generating audio
          await convex.mutation(api.videoData.UpdateVideoStatus, {
            recordId: recordId,
            status: "generating_audio",
          });

          const result = await axios.post(
            BASE_URL + "/api/text-to-speech",
            {
              input: script,
              voice: voice,
            },
            {
              headers: {
                "x-api-key": process.env.NEXT_PUBLIC_AIGURULAB_API_KEY,
                "Content-Type": "application/json",
              },
            }
          );
          console.log(result.data.audio);
          return result.data.audio;
        }
      );

      const GenerateCaptions = await step.run("generateCaptions", async () => {
        try {
          // Update status to generating captions
          await convex.mutation(api.videoData.UpdateVideoStatus, {
            recordId: recordId,
            status: "generating_captions",
          });

          console.log("Audio URL for transcription:", GenerateAudioFile);

          if (!GenerateAudioFile || typeof GenerateAudioFile !== "string") {
            throw new Error(`Invalid audio URL: ${GenerateAudioFile}`);
          }

          const deepgram = createClient(
            process.env.NEXT_PUBLIC_DEEPGRAM_API_KEY
          );

          const { result, error } =
            await deepgram.listen.prerecorded.transcribeUrl(
              {
                url: GenerateAudioFile,
              },
              {
                model: "nova-2",
                smart_format: true,
                punctuate: true,
              }
            );

          if (error) {
            console.error("Deepgram API Error:", error);
            throw new Error(
              `Deepgram transcription failed: ${JSON.stringify(error)}`
            );
          }

          if (!result) {
            console.error("Deepgram returned null result");
            throw new Error("Deepgram transcription returned no result");
          }

          if (!result.results) {
            console.error(
              "Deepgram result missing 'results' property:",
              result
            );
            throw new Error("Invalid Deepgram response structure");
          }

          if (
            !result.results.channels ||
            result.results.channels.length === 0
          ) {
            console.error("No audio channels found in transcription result");
            throw new Error("No audio channels detected in the audio file");
          }

          const channel = result.results.channels[0];
          if (!channel.alternatives || channel.alternatives.length === 0) {
            console.error("No transcription alternatives found");
            throw new Error("No transcription alternatives available");
          }

          const words = channel.alternatives[0]?.words;
          if (!words || words.length === 0) {
            console.warn(
              "No words found in transcription, returning empty array"
            );
            return [];
          }

          console.log(`Successfully transcribed ${words.length} words`);
          return words;
        } catch (error) {
          console.error("Caption generation failed:", error);
          throw new Error(`Caption generation failed: ${error.message}`);
        }
      });

      // Generate image prompt from script
      const GenerateImagePrompts = await step.run(
        "GenerateImagePrompt",
        async () => {
          // Update status to generating image prompts
          await convex.mutation(api.videoData.UpdateVideoStatus, {
            recordId: recordId,
            status: "generating_image_prompts",
          });

          const FINAL_PROMPT = ImagePromptScript.replace(
            "{style}",
            videoStyle
          ).replace("{script}", script);
          const result = await GenerateImageScript.sendMessage(FINAL_PROMPT);
          const resp = JSON.parse(result.response.text());

          return resp;
        }
      );

      // Generate images using AI
      const GenerateImages = await step.run("GenerateImages", async () => {
        // Update status to generating images
        await convex.mutation(api.videoData.UpdateVideoStatus, {
          recordId: recordId,
          status: "generating_images",
        });

        let images = [];
        images = await Promise.all(
          GenerateImagePrompts.map(async (element) => {
            const result = await axios.post(
              BASE_URL + "/api/generate-image",
              {
                width: 1024,
                height: 1024,
                input: element?.imagePrompt,
                model: "sdxl",
                aspectRatio: "1:1",
              },
              {
                headers: {
                  "x-api-key": process.env.NEXT_PUBLIC_AIGURULAB_API_KEY,
                  "Content-Type": "application/json",
                },
              }
            );
            console.log(result.data.image);
            return result.data.image;
          })
        );
        return images;
      });

      // Save all data to DB and mark as completed
      const UpdateDB = await step.run("UpdateDB", async () => {
        // Ensure we have valid data before storing
        const captionData =
          Array.isArray(GenerateCaptions) && GenerateCaptions.length > 0
            ? JSON.stringify(GenerateCaptions)
            : JSON.stringify([]);

        const imageData =
          Array.isArray(GenerateImages) && GenerateImages.length > 0
            ? JSON.stringify(GenerateImages)
            : JSON.stringify([]);

        const result = await convex.mutation(api.videoData.UpdateVideoRecord, {
          recordId: recordId,
          audioUrl: GenerateAudioFile,
          captionJson: captionData,
          images: imageData,
          status: "completed",
        });
        return result;
      });

      return "Executed Successfully";
    } catch (error) {
      // Update status to failed if any error occurs
      await step.run("UpdateStatusFailed", async () => {
        await convex.mutation(api.videoData.UpdateVideoStatus, {
          recordId: recordId,
          status: "failed",
        });
      });

      console.error("Video generation failed:", error);
      throw error;
    }
  }
);
