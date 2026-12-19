/** A topic's video lesson: a YouTube video, keyed "<grade>/<topic slug>". */
export type TopicVideo = { youtubeId: string };

const videos: Record<string, TopicVideo> = {
  "1/object-properties": { youtubeId: "aircAruvnKk" },
};

export const videoFor = (grade: number, slug?: string) =>
  slug ? videos[`${grade}/${slug}`] : undefined;

/** Privacy-enhanced embed URL (no cookies until the video plays). */
export const youtubeEmbed = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
