import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const LEN = 4; // number of OTP boxes
const DEMO_CODE = "6565"; // code typed by the auto demo

// Phases: idle -> typing -> verifying -> success -> (reset) -> idle
const TIMELINE = {
  startFocus: 450, // pause before the 1st box lights up (active glow)
  focusLead: 480, // how long a box glows BEFORE its digit drops in
  perDigit: 540, // gap between each auto-typed digit
  fullPause: 360, // after last digit, before the green glow sweep
  verifyHold: 900, // green circular glow sweep across all 4 boxes
  mergeDelay: 280, // after glow sweep, before boxes merge to check
  successHold: 2200, // how long the checkmark stays before reset
  resetFade: 700, // idle pause after reset before looping (auto only)
};

export default function OtpVerification() {
  const [mode, setMode] = useState("auto"); // "auto" | "manual"
  const [code, setCode] = useState(""); // digits entered so far
  const [phase, setPhase] = useState("idle"); // idle | typing | verifying | success
  const timers = useRef([]);
  const inputRef = useRef(null);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const t = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  // ---- AUTO mode: self-typing loop ----
  useEffect(() => {
    if (mode !== "auto") return;

    const run = () => {
      setPhase("idle");
      setCode("");

      let clock = TIMELINE.startFocus;

      // first box lights up before any digit
      t(() => setPhase("typing"), clock);
      clock += TIMELINE.focusLead;

      // type each digit
      for (let i = 0; i < LEN; i++) {
        t(() => {
          setPhase("typing");
          setCode(DEMO_CODE.slice(0, i + 1));
        }, clock);
        clock += TIMELINE.perDigit;
      }

      // green glow sweep -> merge -> checkmark
      clock += TIMELINE.fullPause;
      t(() => setPhase("verifying"), clock);
      clock += TIMELINE.verifyHold + TIMELINE.mergeDelay;
      t(() => setPhase("success"), clock);

      // hold, then loop
      clock += TIMELINE.successHold + TIMELINE.resetFade;
      t(run, clock);
    };

    run();
    return clearTimers;
  }, [mode]);

  // ---- MANUAL mode: reset state on entering the mode ----
  useEffect(() => {
    if (mode !== "manual") return;
    clearTimers();
    setCode("");
    setPhase("idle");
    return clearTimers;
  }, [mode]);

  // ---- MANUAL mode: once all digits are in, run verify -> success -> reset ----
  useEffect(() => {
    if (mode !== "manual") return;
    if (code.length === LEN && phase !== "verifying" && phase !== "success") {
      t(() => setPhase("verifying"), TIMELINE.fullPause);
      t(
        () => setPhase("success"),
        TIMELINE.fullPause + TIMELINE.verifyHold + TIMELINE.mergeDelay
      );
      t(() => {
        setCode("");
        setPhase("idle");
      }, TIMELINE.fullPause + TIMELINE.verifyHold + TIMELINE.mergeDelay + TIMELINE.successHold);
    }
  }, [code, phase, mode]);

  // ---- MANUAL mode: keep the hidden input focused while accepting input ----
  useEffect(() => {
    if (mode === "manual" && phase !== "success" && phase !== "verifying") {
      inputRef.current?.focus();
    }
  }, [mode, phase]);

  const handleInput = (e) => {
    if (mode !== "manual") return;
    if (phase === "verifying" || phase === "success") return;
    const v = e.target.value.replace(/\D/g, "").slice(0, LEN);
    setCode(v);
    setPhase("typing");
  };

  const verified = phase === "success";
  const acceptingInput = phase !== "verifying" && phase !== "success";
  // active (glowing) box index: where the next digit goes
  const showActive =
    mode === "manual" ? acceptingInput : phase === "typing";
  const activeIndex = showActive && code.length < LEN ? code.length : -1;

  return (
    <>
      <motion.div
        className="card"
        animate={{
          boxShadow: verified
            ? "0 0 0 1px rgba(52,211,153,0.25), 0 30px 80px -30px rgba(16,185,129,0.45)"
            : "0 0 0 1px rgba(255,255,255,0.06), 0 30px 80px -40px rgba(0,0,0,0.8)",
        }}
        transition={{ duration: 0.6 }}
      >
        {/* ambient success glow */}
        <AnimatePresence>
          {verified && (
            <motion.div
              className="ambient-glow"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          )}
        </AnimatePresence>

        {/* Heading crossfade */}
        <div className="heading-slot">
          <AnimatePresence mode="wait">
            {!verified ? (
              <motion.div
                key="ask"
                className="heading"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
              >
                <h2>Let's verify your number</h2>
                <p>
                  We've sent a 4-digit code to your phone.
                  <br />
                  {mode === "auto"
                    ? "It'll auto-verify once entered."
                    : "Type the code — it verifies once complete."}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="done"
                className="heading success"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, delay: 0.05 }}
              >
                <h2>Verified successfully</h2>
                <p>Your phone number has been verified.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Body: OTP boxes OR success checkmark */}
        <div className="body-slot">
          {/* invisible input captures real typing in manual mode */}
          {mode === "manual" && !verified && (
            <input
              ref={inputRef}
              className="otp-input"
              value={code}
              onChange={handleInput}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={LEN}
              aria-label="Enter verification code"
            />
          )}

          <AnimatePresence mode="popLayout">
            {!verified ? (
              <motion.div
                key="otp"
                className="otp-row"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0, filter: "blur(6px)" }}
                transition={{ duration: 0.3 }}
              >
                {Array.from({ length: LEN }).map((_, i) => {
                  const digit = code[i];
                  const isFilled = i < code.length;
                  const isActive = i === activeIndex;
                  const isVerifying = phase === "verifying";

                  let animate;
                  let transition;
                  if (isVerifying) {
                    // green circular glow sweeping across each box (staggered)
                    animate = {
                      borderColor: "rgba(52,211,153,0.95)",
                      boxShadow:
                        "0 0 0 3px rgba(52,211,153,0.2), 0 0 26px rgba(52,211,153,0.55)",
                      borderRadius: 30,
                      scale: [1, 1.1, 1],
                    };
                    transition = { duration: 0.5, delay: i * 0.13, ease: "easeOut" };
                  } else if (isActive) {
                    animate = {
                      borderColor: "rgba(255,122,69,0.9)",
                      boxShadow:
                        "0 0 0 3px rgba(255,122,69,0.18), 0 0 22px rgba(255,122,69,0.35)",
                    };
                    transition = { duration: 0.25 };
                  } else {
                    animate = {
                      borderColor: "rgba(255,255,255,0.12)",
                      boxShadow: "0 0 0 0px rgba(255,122,69,0)",
                    };
                    transition = { duration: 0.25 };
                  }

                  return (
                    <motion.div
                      key={i}
                      layout
                      className={`otp-box${isActive ? " active" : ""}${
                        isFilled ? " filled" : ""
                      }`}
                      animate={animate}
                      transition={transition}
                    >
                      <AnimatePresence>
                        {isFilled && (
                          <motion.span
                            key="d"
                            initial={{ opacity: 0, y: 10, scale: 0.5 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ type: "spring", stiffness: 520, damping: 24 }}
                          >
                            {digit}
                          </motion.span>
                        )}
                      </AnimatePresence>
                      {isActive && <span className="caret" />}
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                key="check"
                className="check-box"
                initial={{ scale: 0.4, opacity: 0, borderRadius: "30%" }}
                animate={{ scale: 1, opacity: 1, borderRadius: "26%" }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
              >
                <motion.div
                  className="check-pulse"
                  initial={{ scale: 0.6, opacity: 0.7 }}
                  animate={{ scale: 1.8, opacity: 0 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                />
                <svg viewBox="0 0 52 52" className="check-svg">
                  <motion.path
                    d="M14 27 L23 36 L39 18"
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.45, delay: 0.18, ease: "easeOut" }}
                  />
                </svg>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="footer">
          <span>Didn't receive the code?</span>
          <button
            onClick={() => {
              if (mode === "manual" && acceptingInput) {
                setCode("");
                setPhase("idle");
                inputRef.current?.focus();
              }
            }}
          >
            Resend
          </button>
        </div>
      </motion.div>

      {/* Auto / Manual switch */}
      <div className="mode-switch" role="tablist">
        <button
          className={mode === "auto" ? "on" : ""}
          onClick={() => setMode("auto")}
        >
          Auto
        </button>
        <button
          className={mode === "manual" ? "on" : ""}
          onClick={() => setMode("manual")}
        >
          Manual
        </button>
        <motion.span
          className="switch-pill"
          animate={{ x: mode === "auto" ? 0 : "100%" }}
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      </div>
    </>
  );
}
