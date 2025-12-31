"use client";
import { Cake, Gift, Heart, Pause, Play } from "lucide-react";
import { useEffect, useState, useRef } from "react";

interface ConfettiOptions {
  particleCount?: number;
  spread?: number;
  startVelocity?: number;
  origin?: { x: number; y: number };
  angle?: number;
  colors?: string[];
}

declare global {
  interface Window {
    confetti: (options: ConfettiOptions) => void;
    webkitAudioContext: typeof AudioContext;
  }
}

const BirthdayWishes = () => {
  // Check if it's January 1, 2026 or later
  const targetDate = new Date("2026-01-01T00:00:00").getTime();
  const now = new Date().getTime();
  const initialIsBirthday = now >= targetDate;

  const [isBirthdayDate, setIsBirthdayDate] = useState(initialIsBirthday);
  const [userInteracted, setUserInteracted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [showContent, setShowContent] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [balloons, setBalloons] = useState<
    Array<{
      id: number;
      left: number;
      delay: number;
      duration: number;
      config: { color: string; shadow: string };
    }>
  >([]);
  const [rockets, setRockets] = useState<
    Array<{
      id: number;
      left: number;
      delay: number;
      color: string;
    }>
  >([]);

  // Fire confetti from bottom corners
  const fireConfetti = () => {
    const count = 200;

    function fire(particleRatio: number, opts: ConfettiOptions) {
      window.confetti(
        Object.assign({}, opts, {
          particleCount: Math.floor(count * particleRatio),
        })
      );
    }

    // Fire from bottom left
    fire(0.25, {
      spread: 60,
      startVelocity: 55,
      origin: { x: 0, y: 1 },
      angle: 45,
    });
    fire(0.2, {
      spread: 80,
      startVelocity: 65,
      origin: { x: 0, y: 1 },
      angle: 45,
    });

    // Fire from bottom right
    setTimeout(() => {
      fire(0.25, {
        spread: 60,
        startVelocity: 55,
        origin: { x: 1, y: 1 },
        angle: 135,
      });
      fire(0.2, {
        spread: 80,
        startVelocity: 65,
        origin: { x: 1, y: 1 },
        angle: 135,
      });
    }, 100);
  };

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  // Countdown Timer Effect - Real countdown to January 1, 2026
  useEffect(() => {
    const targetDate = new Date("2026-01-01T00:00:00").getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance <= 0) {
        setTimeRemaining({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        // Trigger reveal animation first
        setTimeout(() => {
          setTimeout(() => {
            setIsBirthdayDate(true);
          }, 1500);
        }, 500);
      } else {
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor(
          (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
        );
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        setTimeRemaining({ days, hours, minutes, seconds });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, []);

  // Setup audio on component mount
  useEffect(() => {
    const audio = new Audio("/happy-birthday-254480.mp3");
    audio.volume = 0.5;
    audio.loop = true;
    audioRef.current = audio;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Handle user interaction on countdown to enable audio
  useEffect(() => {
    if (userInteracted || isBirthdayDate) return;

    const handleInteraction = () => {
      setUserInteracted(true);
    };

    document.addEventListener("click", handleInteraction, { once: true });
    document.addEventListener("touchstart", handleInteraction, { once: true });

    return () => {
      document.removeEventListener("click", handleInteraction);
      document.removeEventListener("touchstart", handleInteraction);
    };
  }, [userInteracted, isBirthdayDate]);

  // Auto-play music when birthday content shows
  useEffect(() => {
    if (isBirthdayDate && audioRef.current) {
      const playAudio = async () => {
        try {
          await audioRef.current!.play();
          setIsPlaying(true);
        } catch (err) {
          // If autoplay fails, try again after a short delay
          setTimeout(async () => {
            try {
              await audioRef.current!.play();
              setIsPlaying(true);
            } catch (e) {
              console.log("Audio autoplay blocked:", e);
            }
          }, 100);
        }
      };
      playAudio();
    }
  }, [isBirthdayDate]);

  useEffect(() => {
    // Only run birthday animations if it's the birthday date
    if (!isBirthdayDate) return;
    // Load confetti library
    const script = document.createElement("script");
    script.src =
      "https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js";
    script.async = true;
    document.body.appendChild(script);

    let confettiInterval: NodeJS.Timeout;

    script.onload = () => {
      setTimeout(() => {
        setShowContent(true);
        fireConfetti();
        // Fire confetti 3 times only (at 0s, 2s, 4s)
        let confettiCount = 1;
        confettiInterval = setInterval(() => {
          if (confettiCount < 2) {
            fireConfetti();
            confettiCount++;
          } else {
            clearInterval(confettiInterval);
          }
        }, 2000);

        // Start fireworks 3 seconds after confetti completes (at 9s total)
        // Confetti ends at 6s (0s + 2s + 2s + 2s), fireworks start at 9s
        setTimeout(() => {
          // Launch rockets - create 8 rockets that launch one after another
          const rocketColors = [
            "#FF1493",
            "#FFD700",
            "#00BFFF",
            "#FF6347",
            "#9370DB",
            "#00FA9A",
            "#FF69B4",
            "#1E90FF",
          ];
          const rocketsArray = rocketColors.map((color, i) => ({
            id: i,
            left: 15 + i * 10, // Spread across the bottom
            delay: i * 0.5, // Launch every 0.5 seconds
            color: color,
          }));
          setRockets(rocketsArray);

          // Clear rockets after animation completes (2s launch + 0.5s explosion = 2.5s per rocket)
          setTimeout(() => {
            setRockets([]);
          }, 8000);
        }, 5000); // 9 seconds = 6s (confetti) + 3s (delay)
      }, 500);
    };

    // Generate colorful balloons with SVG gradients
    const balloonConfigs = [
      { color: "#FF1493", shadow: "rgba(255, 20, 147, 0.8)" }, // Deep Pink
      { color: "#00BFFF", shadow: "rgba(0, 191, 255, 0.8)" }, // Deep Sky Blue
      { color: "#9370DB", shadow: "rgba(147, 112, 219, 0.8)" }, // Medium Purple
      { color: "#FFD700", shadow: "rgba(255, 215, 0, 0.8)" }, // Gold
      { color: "#FF6347", shadow: "rgba(255, 99, 71, 0.8)" }, // Tomato
      { color: "#00FA9A", shadow: "rgba(0, 250, 154, 0.8)" }, // Medium Spring Green
      { color: "#FF69B4", shadow: "rgba(255, 105, 180, 0.8)" }, // Hot Pink
      { color: "#1E90FF", shadow: "rgba(30, 144, 255, 0.8)" }, // Dodger Blue
    ];

    const balloonArray = Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: Math.random() * 85 + 5,
      delay: i * 0.3,
      duration: 10 + Math.random() * 2,
      config: balloonConfigs[i % balloonConfigs.length],
    }));
    setBalloons(balloonArray);

    return () => {
      if (confettiInterval) clearInterval(confettiInterval);
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBirthdayDate]);

  const scrollToSection = (index: number) => {
    const element = document.getElementById(`section-${index}`);
    element?.scrollIntoView({ behavior: "smooth" });
  };

  // Show countdown if not yet birthday date
  if (!isBirthdayDate) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-purple-50 to-indigo-50 overflow-hidden flex items-center justify-center relative">
        {/* Animated gradient orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-10 left-5 md:top-20 md:left-20 w-64 h-64 md:w-96 md:h-96 bg-gradient-to-br from-pink-300 to-rose-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
          <div className="absolute top-20 right-5 md:top-40 md:right-20 w-64 h-64 md:w-96 md:h-96 bg-gradient-to-br from-purple-300 to-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-10 left-1/2 w-64 h-64 md:bottom-20 md:w-96 md:h-96 bg-gradient-to-br from-blue-300 to-cyan-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        </div>

        {/* Countdown Content */}
        <div className="relative z-10 text-center px-4 sm:px-6 max-w-6xl mx-auto w-full">
          <div className="mb-8 sm:mb-12 md:mb-16 animate-fadeInDown">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 bg-gradient-to-r from-rose-500 via-purple-500 to-indigo-600 bg-clip-text text-transparent leading-tight px-2">
              🎊 Happy New Year 2026! 🎊
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-medium text-gray-600 px-2 mb-3">
              Something Beautiful is Coming for Priyanka Didi
            </p>
            <p className="text-base sm:text-lg md:text-xl text-purple-600 font-semibold px-2">
              Wishing you joy, success, and wonderful moments in the New Year!
              ✨
            </p>
          </div>

          {/* Countdown Timer */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6 max-w-5xl mx-auto mb-8 sm:mb-12 md:mb-16">
            <div className="countdown-card group">
              <div className="countdown-number bg-gradient-to-br from-rose-400 to-pink-500">
                {String(timeRemaining.days).padStart(2, "0")}
              </div>
              <div className="countdown-label">Days</div>
            </div>
            <div className="countdown-card group">
              <div className="countdown-number bg-gradient-to-br from-purple-400 to-indigo-500">
                {String(timeRemaining.hours).padStart(2, "0")}
              </div>
              <div className="countdown-label">Hours</div>
            </div>
            <div className="countdown-card group">
              <div className="countdown-number bg-gradient-to-br from-indigo-400 to-blue-500">
                {String(timeRemaining.minutes).padStart(2, "0")}
              </div>
              <div className="countdown-label">Minutes</div>
            </div>
            <div className="countdown-card group">
              <div className="countdown-number bg-gradient-to-br from-blue-400 to-cyan-500">
                {String(timeRemaining.seconds).padStart(2, "0")}
              </div>
              <div className="countdown-label">Seconds</div>
            </div>
          </div>

          {/* Message */}
          <div className="animate-fadeInUp px-2">
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl font-medium text-gray-700 mb-2 sm:mb-3">
              Until your special celebration arrives ⏰
            </p>
            <p className="text-sm sm:text-base md:text-lg text-gray-500">
              Get ready for an unforgettable New Year celebration! 🎉
            </p>
          </div>
        </div>

        <style jsx>{`
          .countdown-card {
            background: rgba(255, 255, 255, 0.8);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.3);
            border-radius: 16px;
            padding: 1rem 0.75rem;
            transform: translateY(0);
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
          }

          @media (min-width: 640px) {
            .countdown-card {
              padding: 1.5rem 1rem;
              border-radius: 20px;
            }
          }

          @media (min-width: 768px) {
            .countdown-card {
              padding: 2rem 1.5rem;
              border-radius: 24px;
            }
          }

          .countdown-card:hover {
            transform: translateY(-8px) scale(1.02);
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.12);
            background: rgba(255, 255, 255, 0.95);
          }

          @media (max-width: 640px) {
            .countdown-card:hover {
              transform: translateY(-4px) scale(1.01);
            }
          }

          .countdown-number {
            font-size: 2rem;
            font-weight: 800;
            color: white;
            border-radius: 12px;
            padding: 1rem 0.5rem;
            margin-bottom: 0.5rem;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          }

          @media (min-width: 480px) {
            .countdown-number {
              font-size: 2.5rem;
              padding: 1.25rem 0.75rem;
              margin-bottom: 0.75rem;
            }
          }

          @media (min-width: 640px) {
            .countdown-number {
              font-size: 3rem;
              padding: 1.5rem 1rem;
              margin-bottom: 1rem;
              border-radius: 14px;
            }
          }

          @media (min-width: 768px) {
            .countdown-number {
              font-size: 3.5rem;
            }
          }

          @media (min-width: 1024px) {
            .countdown-number {
              font-size: 4.5rem;
              border-radius: 16px;
            }
          }

          .countdown-card:hover .countdown-number {
            transform: scale(1.05);
            box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
          }

          .countdown-label {
            font-size: 0.75rem;
            font-weight: 600;
            color: #6b7280;
            text-transform: uppercase;
            letter-spacing: 0.1em;
            transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          }

          @media (min-width: 480px) {
            .countdown-label {
              font-size: 0.875rem;
            }
          }

          @media (min-width: 768px) {
            .countdown-label {
              font-size: 1rem;
            }
          }

          @media (min-width: 1024px) {
            .countdown-label {
              font-size: 1.125rem;
            }
          }

          .countdown-card:hover .countdown-label {
            color: #374151;
            transform: translateY(-2px);
          }

          @keyframes blob {
            0%,
            100% {
              transform: translate(0, 0) scale(1);
            }
            33% {
              transform: translate(30px, -50px) scale(1.1);
            }
            66% {
              transform: translate(-20px, 20px) scale(0.9);
            }
          }

          @keyframes fadeInDown {
            from {
              opacity: 0;
              transform: translateY(-40px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(40px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .animate-blob {
            animation: blob 7s infinite;
          }

          .animation-delay-2000 {
            animation-delay: 2s;
          }

          .animation-delay-4000 {
            animation-delay: 4s;
          }

          .animate-fadeInDown {
            animation: fadeInDown 1s cubic-bezier(0.4, 0, 0.2, 1);
          }

          .animate-fadeInUp {
            animation: fadeInUp 1s cubic-bezier(0.4, 0, 0.2, 1) 0.3s both;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 overflow-hidden">
      {/* Music Control Button */}
      <button
        onClick={toggleMusic}
        className="fixed top-6 right-6 z-50 p-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full shadow-2xl hover:scale-110 transform transition-all duration-300 hover:shadow-pink-500/50"
        aria-label={isPlaying ? "Pause music" : "Play music"}
      >
        {isPlaying ? (
          <Pause className="w-6 h-6" />
        ) : (
          <Play className="w-6 h-6" />
        )}
      </button>
      {/* Colorful SVG Balloons - Only 3 times */}
      {balloons.map((balloon) => (
        <div
          key={balloon.id}
          className="fixed pointer-events-none z-50"
          style={{
            left: `${balloon.left}%`,
            bottom: "-100px",
            animation: `riseUp ${balloon.duration}s ease-in-out ${balloon.delay}s 3`,
          }}
        >
          <svg
            width="60"
            height="80"
            viewBox="0 0 60 80"
            style={{
              filter: `drop-shadow(0 0 15px ${balloon.config.shadow})`,
            }}
          >
            <ellipse
              cx="30"
              cy="35"
              rx="25"
              ry="30"
              fill={balloon.config.color}
              opacity="0.9"
            />
            <path
              d="M 30 65 Q 28 72 30 78"
              stroke={balloon.config.color}
              strokeWidth="2"
              fill="none"
            />
            <ellipse
              cx="22"
              cy="28"
              rx="8"
              ry="10"
              fill="white"
              opacity="0.4"
            />
          </svg>
        </div>
      ))}

      {/* Sky Rockets Animation */}
      {rockets.map((rocket) => (
        <div
          key={rocket.id}
          className="fixed pointer-events-none z-50"
          style={{
            left: `${rocket.left}%`,
            bottom: "0px",
            animation: `rocketLaunch 2s ease-out ${rocket.delay}s forwards`,
          }}
          onAnimationEnd={(e) => {
            // Trigger explosion at the end of rocket launch
            if (e.animationName === "rocketLaunch" && window.confetti) {
              const x = rocket.left / 100;
              const y = 0.15; // Near top of screen

              // Main explosion burst
              window.confetti({
                particleCount: 200,
                spread: 360,
                startVelocity: 50,
                origin: { x, y },
                colors: [rocket.color, "#FFD700", "#FFF"],
              });

              // Secondary sparkle trails
              setTimeout(() => {
                window.confetti({
                  particleCount: 100,
                  spread: 180,
                  startVelocity: 30,
                  origin: { x, y },
                  colors: [rocket.color, "#FFF"],
                });
              }, 150);

              // Falling sparkles
              setTimeout(() => {
                window.confetti({
                  particleCount: 50,
                  spread: 120,
                  startVelocity: 20,
                  origin: { x, y },
                  colors: [rocket.color],
                });
              }, 300);
            }
          }}
        >
          {/* Rocket SVG */}
          <svg width="40" height="60" viewBox="0 0 40 60">
            {/* Rocket body */}
            <rect
              x="15"
              y="20"
              width="10"
              height="30"
              fill={rocket.color}
              rx="2"
            />
            {/* Rocket nose */}
            <polygon
              points="20,5 15,20 25,20"
              fill={rocket.color}
              opacity="0.9"
            />
            {/* Rocket fins */}
            <polygon
              points="15,40 10,50 15,50"
              fill={rocket.color}
              opacity="0.8"
            />
            <polygon
              points="25,40 30,50 25,50"
              fill={rocket.color}
              opacity="0.8"
            />
            {/* Flame */}
            <ellipse cx="20" cy="52" rx="5" ry="8" fill="#FFD700" opacity="0.9">
              <animate
                attributeName="ry"
                values="8;12;8"
                dur="0.3s"
                repeatCount="indefinite"
              />
            </ellipse>
            <ellipse cx="20" cy="54" rx="3" ry="6" fill="#FF6347" opacity="0.8">
              <animate
                attributeName="ry"
                values="6;9;6"
                dur="0.3s"
                repeatCount="indefinite"
              />
            </ellipse>
            {/* Spark trail */}
            <circle cx="20" cy="58" r="2" fill="#FFF" opacity="0.6">
              <animate
                attributeName="opacity"
                values="0.6;0.2;0.6"
                dur="0.2s"
                repeatCount="indefinite"
              />
            </circle>
          </svg>
        </div>
      ))}

      {/* Hero Section */}
      <section
        id="section-0"
        className="min-h-screen flex items-center justify-center relative px-4 py-12"
      >
        <div
          className={`text-center w-fit  items-center justify-center h-full flex flex-col transition-all duration-1000 ease-out transform ${
            showContent
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-10"
          }`}
        >
          <div className="relative inline-block">
            <h1 className="text-7xl md:text-9xl font-black mb-8 hero-text">
              Happy Birthday
            </h1>

            <div className="flex items-center justify-center gap-4 mb-6">
              <Heart
                className="w-12 h-12 text-red-500 animate-heartbeat"
                fill="currentColor"
              />
              <h2 className="text-6xl md:text-8xl font-black name-text">
                Priyanka
              </h2>
              <Heart
                className="w-12 h-12 text-red-500 animate-heartbeat"
                fill="currentColor"
              />
            </div>

            <p className="text-3xl md:text-5xl font-bold text-purple-600 mb-8">
              My Dearest Didi ✨
            </p>
          </div>

          <button
            onClick={() => scrollToSection(1)}
            className="mt-8 px-10 py-5 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 text-white text-xl font-bold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-110 transition-all duration-300"
          >
            Explore My Wishes 💝
          </button>
        </div>
      </section>

      {/* About Didi Section */}
      <section
        id="section-1"
        className="min-h-screen flex items-center justify-center px-4 py-20 bg-gradient-to-br from-purple-100 to-pink-100"
      >
        <div className="max-w-4xl w-full">
          <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl p-8 md:p-12 border border-purple-200 transform hover:scale-105 transition-all duration-500">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">⭐</div>
              <h3 className="text-5xl md:text-6xl font-black gradient-text mb-4">
                You Are My Everything
              </h3>
            </div>

            <div className="space-y-6 text-lg md:text-xl text-gray-700 leading-relaxed">
              <p className="text-center text-2xl font-bold text-purple-700">
                To my guiding star, my protector, my best friend... 💫
              </p>

              <p>
                Didi, you are the sunshine that brightens my darkest days. Your
                smile has the power to melt away all my worries, and your warm
                embrace is my safe haven.{" You've"} always been there, holding
                my hand through every storm.
              </p>

              <p>
                From childhood to now,{" you've"} been my constant support. You
                taught me how to dream big, how to stand tall, and how to love
                unconditionally. Every lesson {"you've"} shared has shaped who I
                am today.
              </p>

              <p className="text-center font-semibold text-2xl text-pink-600 py-4">
                You are not just my sister, you are my hero! 🦸‍♀️
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Memories Section */}
      <section
        id="section-2"
        className="min-h-screen flex items-center justify-center px-4 py-20 bg-gradient-to-br from-blue-100 to-purple-100"
      >
        <div className="max-w-5xl w-full">
          <h3 className="text-5xl md:text-6xl font-black text-center gradient-text mb-12">
            Precious Memories 📸
          </h3>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white/90 backdrop-blur-lg rounded-2xl p-8 shadow-xl transform hover:scale-105 hover:shadow-2xl transition-all duration-300 border border-pink-200">
              <div className="text-5xl mb-4">💝</div>
              <h4 className="text-2xl font-bold text-purple-600 mb-3">
                Your Endless Love
              </h4>
              <p className="text-gray-700">
                Your unconditional love has been my strength.{" You've"}{" "}
                celebrated my victories and comforted me in defeats, never
                judging, always caring.
              </p>
            </div>

            <div className="bg-white/90 backdrop-blur-lg rounded-2xl p-8 shadow-xl transform hover:scale-105 hover:shadow-2xl transition-all duration-300 border border-blue-200">
              <div className="text-5xl mb-4">🌟</div>
              <h4 className="text-2xl font-bold text-purple-600 mb-3">
                Life Lessons
              </h4>
              <p className="text-gray-700">
                Every word of wisdom {" you've"} shared has guided me.{" "}
                {" You've"} taught me courage, kindness, and the importance of
                staying true to myself.
              </p>
            </div>

            <div className="bg-white/90 backdrop-blur-lg rounded-2xl p-8 shadow-xl transform hover:scale-105 hover:shadow-2xl transition-all duration-300 border border-purple-200">
              <div className="text-5xl mb-4">🎭</div>
              <h4 className="text-2xl font-bold text-purple-600 mb-3">
                Forever Together
              </h4>
              <p className="text-gray-700">
                No matter where life takes us, our bond remains unbreakable.
                {" You're"} my forever friend, my confidant, my soul sister.
              </p>
            </div>

            <div className="bg-white/90 backdrop-blur-lg rounded-2xl p-8 shadow-xl transform hover:scale-105 hover:shadow-2xl transition-all duration-300 border border-yellow-200">
              <div className="text-5xl mb-4">🌺</div>
              <h4 className="text-2xl font-bold text-purple-600 mb-3">
                Beautiful Bond
              </h4>
              <p className="text-gray-700">
                Our connection is rare and precious. Through laughter and tears,
                joy and challenges, {" we've"} grown together as sisters and
                friends.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Birthday Wishes Section */}
      <section
        id="section-3"
        className="min-h-screen flex items-center justify-center px-4 py-20 bg-gradient-to-br from-pink-100 to-yellow-100"
      >
        <div className="max-w-4xl w-full">
          <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl p-8 md:p-12 border border-pink-300">
            <div className="text-center mb-8">
              <Cake className="w-20 h-20 text-pink-500 mx-auto mb-4 animate-bounce" />
              <h3 className="text-5xl md:text-6xl font-black gradient-text mb-6">
                My Birthday Wishes For You
              </h3>
            </div>

            <div className="space-y-6 text-lg md:text-xl text-gray-700">
              <div className="flex items-start gap-4 p-6 bg-gradient-to-r from-pink-50 to-pink-100 backdrop-blur-sm rounded-2xl transform hover:scale-105 transition-all duration-300 shadow-md hover:shadow-xl">
                <span className="text-3xl">🌸</span>
                <p>
                  May your life bloom with endless happiness and may every dream
                  in your heart come true.
                </p>
              </div>

              <div className="flex items-start gap-4 p-6 bg-gradient-to-r from-purple-50 to-purple-100 backdrop-blur-sm rounded-2xl transform hover:scale-105 transition-all duration-300 shadow-md hover:shadow-xl">
                <span className="text-3xl">💪</span>
                <p>
                  May you always have the strength to overcome any challenge and
                  the courage to chase your biggest dreams.
                </p>
              </div>

              <div className="flex items-start gap-4 p-6 bg-gradient-to-r from-blue-50 to-blue-100 backdrop-blur-sm rounded-2xl transform hover:scale-105 transition-all duration-300 shadow-md hover:shadow-xl">
                <span className="text-3xl">🏆</span>
                <p>
                  May success follow you in everything you do, and may you
                  achieve all the goals {"you've"} set for yourself.
                </p>
              </div>

              <div className="flex items-start gap-4 p-6 bg-gradient-to-r from-yellow-50 to-yellow-100 backdrop-blur-sm rounded-2xl transform hover:scale-105 transition-all duration-300 shadow-md hover:shadow-xl">
                <span className="text-3xl">❤️</span>
                <p>
                  May you be surrounded by love, laughter, and the warmth of
                  those who cherish you as much as I do.
                </p>
              </div>

              <div className="flex items-start gap-4 p-6 bg-gradient-to-r from-green-50 to-green-100 backdrop-blur-sm rounded-2xl transform hover:scale-105 transition-all duration-300 shadow-md hover:shadow-xl">
                <span className="text-3xl">✨</span>
                <p>
                  May your special day be filled with magical moments, and may
                  this year be your best one yet!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Message Section */}
      <section
        id="section-4"
        className="min-h-screen flex items-center justify-center px-4 py-20 bg-gradient-to-br from-purple-100 via-pink-100 to-red-100"
      >
        <div className="max-w-3xl w-full text-center">
          <Gift className="w-24 h-24 text-red-500 mx-auto mb-8 animate-bounce" />

          <h3 className="text-5xl md:text-7xl font-black gradient-text mb-8">
            You Deserve The World!
          </h3>

          <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl p-8 md:p-12 border border-red-200 mb-8">
            <p className="text-2xl md:text-3xl font-bold text-gray-800 leading-relaxed mb-6">
              Thank you for being the amazing person you are. Thank you for your
              love, your guidance, and your unwavering support.
            </p>

            <p className="text-xl md:text-2xl text-purple-700 font-semibold mb-6">
              On this special day, I want you to know that you are cherished
              beyond measure. You make this world a better place just by being
              in it.
            </p>

            <p className="text-3xl md:text-4xl font-black gradient-text">
              I LOVE YOU SO MUCH, DIDI! ❤️
            </p>
          </div>

          <div className="flex justify-center gap-4 text-5xl">
            <span className="animate-bounce">🎉</span>
            <span className="animate-bounce delay-100">🎂</span>
            <span className="animate-bounce delay-200">🎁</span>
            <span className="animate-bounce delay-300">🎈</span>
            <span className="animate-bounce delay-400">🎊</span>
          </div>
        </div>
      </section>

      <style jsx>{`
        @keyframes riseUp {
          0% {
            transform: translateY(0) translateX(0) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          25% {
            transform: translateY(-25vh) translateX(15px) rotate(8deg);
          }
          50% {
            transform: translateY(-50vh) translateX(-10px) rotate(-5deg);
          }
          75% {
            transform: translateY(-75vh) translateX(20px) rotate(10deg);
          }
          90% {
            opacity: 0.8;
          }
          100% {
            transform: translateY(-110vh) translateX(-15px) rotate(-8deg);
            opacity: 0;
          }
        }

        @keyframes heartbeat {
          0%,
          100% {
            transform: scale(1);
          }
          25% {
            transform: scale(1.2);
          }
          50% {
            transform: scale(1);
          }
          75% {
            transform: scale(1.15);
          }
        }

        @keyframes rocketLaunch {
          0% {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
          5% {
            transform: translateY(-50px) scale(1.05);
          }
          100% {
            transform: translateY(-85vh) scale(1.2);
            opacity: 1;
          }
        }

        .hero-text {
          background: linear-gradient(
            135deg,
            #f093fb 0%,
            #f5576c 50%,
            #4facfe 100%
          );
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: pulse 2s ease-in-out infinite;
        }

        .name-text {
          background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: glow 2s ease-in-out infinite;
        }

        .gradient-text {
          background: linear-gradient(
            135deg,
            #667eea 0%,
            #764ba2 50%,
            #f093fb 100%
          );
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .animate-heartbeat {
          animation: heartbeat 1.5s ease-in-out infinite;
        }

        .delay-100 {
          animation-delay: 0.1s;
        }
        .delay-200 {
          animation-delay: 0.2s;
        }
        .delay-300 {
          animation-delay: 0.3s;
        }
        .delay-400 {
          animation-delay: 0.4s;
        }

        @keyframes glow {
          0%,
          100% {
            filter: drop-shadow(0 0 20px rgba(250, 112, 154, 0.5));
          }
          50% {
            filter: drop-shadow(0 0 40px rgba(254, 225, 64, 0.8));
          }
        }
      `}</style>
    </div>
  );
};

export default BirthdayWishes;
