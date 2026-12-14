import type { Picture } from '@/data/types';

export const canPickFrames = true;

const FRAMES = 4;
const MAX_SIDE = 640;
const QUALITY = 0.7;
const TYPE = 'image/jpeg';

const pictureOf = (source: CanvasImageSource, width: number, height: number): Picture => {
	const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
	const canvas = document.createElement('canvas');
	canvas.width = Math.round(width * scale);
	canvas.height = Math.round(height * scale);
	canvas.getContext('2d')?.drawImage(source, 0, 0, canvas.width, canvas.height);
	return { type: TYPE, data: canvas.toDataURL(TYPE, QUALITY).split(',')[1] ?? '' };
};

const fromImage = (file: File): Promise<Picture> =>
	new Promise((resolve, reject) => {
		const image = new Image();
		image.onload = () => resolve(pictureOf(image, image.naturalWidth, image.naturalHeight));
		image.onerror = () => reject(new Error('That picture could not be read.'));
		image.src = URL.createObjectURL(file);
	});

const seek = (video: HTMLVideoElement, time: number): Promise<void> =>
	new Promise((resolve) => {
		video.onseeked = () => resolve();
		video.currentTime = time;
	});

const fromVideo = async (file: File): Promise<Picture[]> => {
	const video = document.createElement('video');
	video.muted = true;
	video.preload = 'auto';
	video.src = URL.createObjectURL(file);
	await new Promise<void>((resolve, reject) => {
		video.onloadeddata = () => resolve();
		video.onerror = () => reject(new Error('That video could not be read.'));
	});
	const pictures: Picture[] = [];
	for (let index = 0; index < FRAMES; index += 1) {
		await seek(video, (video.duration * (index + 0.5)) / FRAMES);
		pictures.push(pictureOf(video, video.videoWidth, video.videoHeight));
	}
	return pictures;
};

const chosen = (): Promise<File[]> =>
	new Promise((resolve) => {
		const input = document.createElement('input');
		input.type = 'file';
		input.accept = 'video/*,image/*';
		input.multiple = true;
		input.onchange = () => resolve([...(input.files ?? [])]);
		input.oncancel = () => resolve([]);
		input.click();
	});

export const pickFrames = async (): Promise<Picture[] | null> => {
	const files = await chosen();
	const video = files.find((file) => file.type.startsWith('video/'));
	if (video) {
		return fromVideo(video);
	}
	const images = files.filter((file) => file.type.startsWith('image/')).slice(0, FRAMES);
	return images.length ? Promise.all(images.map(fromImage)) : null;
};
