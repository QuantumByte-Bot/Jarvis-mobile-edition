// ===== 3. TOOLS (THE HANDS) =====
async function handleTools(text) {
  const t = text.toLowerCase();

  // 1. Time
  if (/\btime\b/.test(t) || t.includes('టైమ్') || t.includes('సమయం')) {
    return 'The time is ' + new Date().toLocaleTimeString() + ', Boss.';
  }

  // 2. Weather
  if (t.includes('weather') || t.includes('వాతావరణం')) {
    if (!navigator.geolocation) {
      return 'Location is not supported in this browser, Boss.';
    }
    return await new Promise((res) => {
      navigator.geolocation.getCurrentPosition(
        async (p) => {
          try {
            const r = await fetch(
              `https://api.open-meteo.com/v1/forecast?latitude=${p.coords.latitude}&longitude=${p.coords.longitude}&current_weather=true`
            );
            const d = await r.json();
            res(`It is ${d.current_weather.temperature} degrees Celsius now, Boss.`);
          } catch (e) {
            res('Weather service error, Boss.');
          }
        },
        () => res('I need location permission for weather, Boss.')
      );
    });
  }

  // 3. Timer
  const m = t.match(/(\d+)\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)/i);
  if ((t.includes('timer') || t.includes('టైమర్')) && m) {
    const amount = parseInt(m[1], 10);
    const unit = m[2].toLowerCase();
    const factor = /^(hours?|hrs?|h)/.test(unit)
      ? 3600000
      : /^(seconds?|secs?|s)/.test(unit)
      ? 1000
      : 60000;
    const duration = amount * factor;
    setTimeout(() => {
      if (typeof speak === 'function') {
        speak(`టైమర్ పూర్తయింది! ${amount} ${unit} అయ్యాయి.`);
      }
    }, duration);
    return `Timer set for ${amount} ${unit}.`;
  }

  // 4. Translate
  if (
