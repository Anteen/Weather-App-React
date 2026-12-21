import { useCallback } from 'react';
import videoRainy from '../assets/background-videos/rain-28236.mp4'
import posterRainy from '../assets/background-posters/rain-28236.jpg'
import videoSnowy from '../assets/background-videos/snow-1387.mp4'
import posterSnowy from '../assets/background-posters/snow-1387.jpg'
import videoSunny from '../assets/background-videos/white-clouds-2099.mp4'
import posterSunny from '../assets/background-posters/white-clouds-2099.jpg'
import videoLightning from '../assets/background-videos/lightning-88492.mp4'
import posterLightning from '../assets/background-posters/lightning-88492.jpg'
import videoDarkClouds from '../assets/background-videos/clouds-16495.mp4'
import posterDarkClouds from '../assets/background-posters/clouds-16495.jpg'
import videoCloudy from '../assets/background-videos/clouds-1154.mp4'
import posterCloudy from '../assets/background-posters/clouds-1154.jpg'
import styles from './ContainerWithData.module.css'

const VideoBackground = ({description}) => {

    const getBackgroundVideo = useCallback(() => {
        switch(description) {
            case 'Rain': return { video: videoRainy, poster: posterRainy };
            case 'Drizzle': return { video: videoRainy, poster: posterRainy };
            case 'Snow': return { video: videoSnowy, poster: posterSnowy };
            case 'snow': return { video: videoSnowy, poster: posterSnowy };
            case 'Clear': return { video: videoSunny, poster: posterSunny };
            case 'Thunderstorm': return { video: videoLightning, poster: posterLightning };
            case 'Clouds': return { video: videoCloudy, poster: posterCloudy };
            case 'Mist': return { video: videoDarkClouds, poster: posterDarkClouds };
            case 'Smoke': return { video: videoDarkClouds, poster: posterDarkClouds };
            case 'Haze': return { video: videoDarkClouds, poster: posterDarkClouds };
            case 'Dust': return { video: videoDarkClouds, poster: posterDarkClouds };
            case 'Fog': return { video: videoDarkClouds, poster: posterDarkClouds };
            case 'Sand': return { video: videoDarkClouds, poster: posterDarkClouds };
            case 'Ash': return { video: videoDarkClouds, poster: posterDarkClouds };
            case 'Squall': return { video: videoLightning, poster: posterLightning };
            case 'Tornado': return { video: videoLightning, poster: posterLightning };
            default: return {};
        }
    }, [description]);
    
    const { video, poster } = getBackgroundVideo();
    
    return <video className={styles.backgroundVideo} src={video} poster={poster} autoPlay muted loop />

}
export default VideoBackground;