import { motion } from 'motion/react';
import { videoMotion } from '../../animations/variants.js';
import './Hero.css';

const VIDEO_SRC =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260508_215831_c6a8989c-d716-4d8d-8745-e972a2eec711.mp4';

/**
 * Full-screen background video layer.
 * Sits behind the navbar (z-50) and footer content (z-30).
 */
export default function Hero() {
  return (
    <div className="hero" aria-hidden="true">
      <motion.div className="hero__video-wrap" {...videoMotion}>
        <video
          className="hero__video"
          src={VIDEO_SRC}
          autoPlay
          muted
          playsInline
        />
      </motion.div>
    </div>
  );
}
