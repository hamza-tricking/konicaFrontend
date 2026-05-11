export const HERO_VIDEO_URL = 'https://res.cloudinary.com/ddltz8kza/video/upload/v1778290573/Make_object_rotate_falling_202604280917_jjoquw.mp4';
export const SCROLL_VIDEO_URL = 'https://res.cloudinary.com/ddltz8kza/video/upload/v1778290403/Canon_product_commercial_explod_oktbgm.mp4';

const videoCache = new Map<string, HTMLVideoElement>();

// Expose cache globally for components to access
if (typeof window !== 'undefined') {
  (window as any).__videoCache = videoCache;
}

export function preloadVideo(url: string): HTMLVideoElement {
  if (videoCache.has(url)) return videoCache.get(url)!;

  const video = document.createElement('video');
  video.preload = 'auto';
  video.muted = true;
  video.playsInline = true;
  video.crossOrigin = 'anonymous';
  video.src = url;
  video.load();
  videoCache.set(url, video);
  return video;
}

export function preloadVideoAsync(url: string, onProgress?: (progress: number) => void): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    // Check cache first
    if (videoCache.has(url)) {
      const cachedVideo = videoCache.get(url)!;
      // If cached video is already loaded, resolve immediately
      if (cachedVideo.readyState >= 4) { // HAVE_ENOUGH_DATA
        if (onProgress) {
          onProgress(20);
          setTimeout(() => onProgress(60), 150);
          setTimeout(() => onProgress(100), 300);
        }
        resolve(cachedVideo);
        return;
      }
    }

    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = 'anonymous';
    
    const handleError = (error: any) => {
      console.error('Video preload error:', error);
      reject(error);
    };

    let progressInterval: NodeJS.Timeout;
    let currentProgress = 0;
    let hasReachedCanPlay = false;

    const simulateProgress = () => {
      if (onProgress && currentProgress < 75 && !hasReachedCanPlay) {
        // Smooth, predictable progress increments
        const increment = Math.random() * 8 + 3; // 3-11% increment
        currentProgress = Math.min(currentProgress + increment, 75);
        onProgress(Math.round(currentProgress));
      }
    };

    const handleProgress = () => {
      // Only use real progress if it's higher than current and we haven't reached canplay yet
      if (video.buffered.length > 0 && onProgress && !hasReachedCanPlay) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1);
        const duration = video.duration;
        if (duration && bufferedEnd > 0) {
          const realProgress = Math.min((bufferedEnd / duration) * 100, 80);
          // Only update if real progress is higher than current
          if (realProgress > currentProgress) {
            currentProgress = realProgress;
            onProgress(Math.round(currentProgress));
          }
        }
      }
    };

    const handleCanPlay = () => {
      console.log('Video can play');
      hasReachedCanPlay = true;
      clearInterval(progressInterval);
      if (onProgress) {
        currentProgress = Math.max(currentProgress, 90);
        onProgress(90);
      }
      
      // Simple approach: just wait a bit then complete
      setTimeout(() => {
        console.log('Video ready enough, completing');
        if (onProgress) onProgress(100);
        videoCache.set(url, video);
        resolve(video);
      }, 1000);
    };

    const handleCanPlayThrough = () => {
      console.log('Video can play through - fully loaded');
      clearInterval(progressInterval);
      if (onProgress) onProgress(100);
      videoCache.set(url, video);
      resolve(video);
    };

    // Start progress simulation
    progressInterval = setInterval(simulateProgress, 500); // Slower updates

    video.addEventListener('error', handleError, { once: true });
    video.addEventListener('progress', handleProgress);
    video.addEventListener('canplay', handleCanPlay, { once: true });
    video.addEventListener('canplaythrough', handleCanPlayThrough, { once: true });
    
    // Set a timeout to prevent hanging
    setTimeout(() => {
      clearInterval(progressInterval);
      if (video.readyState >= 3) { // HAVE_FUTURE_DATA
        console.log('Video timeout but ready enough');
        if (onProgress) onProgress(100);
        videoCache.set(url, video);
        resolve(video);
      } else {
        reject(new Error('Video preload timeout'));
      }
    }, 8000); // Reduced to 8 seconds
    
    // Additional fallback: force completion after 5 seconds if we have some progress
    setTimeout(() => {
      if (currentProgress >= 50 && currentProgress < 100) {
        console.log('Force completion: video has enough data');
        clearInterval(progressInterval);
        if (onProgress) onProgress(100);
        videoCache.set(url, video);
        resolve(video);
      }
    }, 5000);

    // Start with initial progress
    if (onProgress) onProgress(5);

    video.src = url;
    video.load();
  });
}

export async function extractFramesFromVideo(
  url: string,
  frameCount: number = 60,
  quality: number = 0.7,
  onProgress?: (progress: number) => void
): Promise<HTMLImageElement[]> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.src = url;
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;

    const handleError = (error: any) => {
      console.error('Video loading error:', error);
      reject(error);
    };

    video.addEventListener('error', handleError, { once: true });

    video.addEventListener('loadeddata', async () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        canvas.width = Math.min(video.videoWidth, 1280);
        canvas.height = Math.min(video.videoHeight, 720);

        const frames: HTMLImageElement[] = [];

        for (let i = 0; i < frameCount; i++) {
          const time = (i / frameCount) * video.duration;
          video.currentTime = time;

          await new Promise<void>((seekResolve) => {
            const handleSeeked = () => {
              video.removeEventListener('seeked', handleSeeked);
              seekResolve();
            };
            
            video.addEventListener('seeked', handleSeeked, { once: true });
            
            // Add timeout to prevent hanging
            setTimeout(() => {
              video.removeEventListener('seeked', handleSeeked);
              seekResolve();
            }, 1000);
          });

          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const img = new Image();
          img.src = canvas.toDataURL('image/jpeg', quality);
          
          await new Promise<void>((imgResolve) => {
            const handleLoad = () => {
              img.removeEventListener('load', handleLoad);
              imgResolve();
            };
            
            img.addEventListener('load', handleLoad, { once: true });
            
            // Add timeout to prevent hanging
            setTimeout(() => {
              img.removeEventListener('load', handleLoad);
              imgResolve();
            }, 1000);
          });
          
          frames.push(img);
          
          // Update progress during extraction
          if (onProgress) {
            const progress = 20 + ((i + 1) / frameCount) * 60; // 20% to 80%
            onProgress(Math.min(progress, 80));
          }
        }

        resolve(frames);
      } catch (error) {
        console.error('Frame extraction error:', error);
        reject(error);
      }
    }, { once: true });

    // Start loading the video
    video.load();
  });
}
