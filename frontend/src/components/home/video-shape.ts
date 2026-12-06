import type { VideoRef } from "@/lib/content";

// A video is shown in the shape it was made in (chosen in the Staff Portal): wide, or upright for one filmed or edited for phones.
// On phones an upright video gets an upright player; from tablet width every player is wide (see VideoStage).

/** Whether a video is upright. (An API answer that says nothing about the shape: TikTok videos are upright.) */
export const isUpright = (video: VideoRef | null) => video !== null && (video.shape ? video.shape === "phone" : video.provider === "tiktok");

/** The shape of a player's box. */
export const frameShape = (upright: boolean) => (upright ? "aspect-[9/16] md:aspect-video" : "aspect-video");

/** The width of what holds an upright video's player: on phones as wide as fits, never taller than 80% of the screen; then the whole column. */
export const uprightWidth = "w-[min(100%,22.5rem,max(16rem,calc(80svh*9/16)))] md:w-full";

/**
 * The `sizes` of a cover picture in an upright box `width` pixels wide. A wide picture there is scaled to the box's height and its sides
 * are cut off, so it has to be fetched about three times as wide as the box.
 */
export const uprightSizes = (cover: { width: number; height: number }, width: number) => `${cover.width > cover.height ? Math.round(width * 3.2) : width}px`;
