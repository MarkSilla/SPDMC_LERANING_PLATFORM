import donaldStoryVideo from "../assets/story-1.mp4";
import norbyStoryVideo from "../assets/story-2.mp4";
import donaldTranscriptMarkdown from "../../Story-1.md?raw";
import norbyTranscriptMarkdown from "../../Story-2.md?raw";

const extractTranscript = (markdown = "") => {
  const transcriptSection = markdown.split(/^## Transcript\s*$/m)[1] || "";
  const transcript = transcriptSection.split(/^---\s*$/m)[0] || "";

  return transcript
    .replace(/\*\*([\s\S]*?)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .trim();
};

const donaldTranscript = extractTranscript(donaldTranscriptMarkdown);
const norbyTranscript = extractTranscript(norbyTranscriptMarkdown);

const stories = [
  {
    _id: "norby",
    storyNumber: 1,
    displayName: "Norby",
    orientation: "vertical",
    description: "A patient shares their experience with SPDMC.",
    language: "",
    captions: [],
    pullQuote: "",
    transcript: norbyTranscript,
    videoSrc: norbyStoryVideo,
  },
  {
    _id: "donald",
    storyNumber: 2,
    displayName: "Donald",
    orientation: "horizontal",
    description: "A patient shares their experience with SPDMC.",
    language: "",
    captions: [],
    pullQuote: "",
    transcript: donaldTranscript,
    videoSrc: donaldStoryVideo,
  },
];

export const patientStoryVideos = stories.map((story) => ({
  ...story,
  hasCaptions: Boolean(story.captions?.length),
}));
