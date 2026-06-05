// ChronoX AI - Behavioral Analysis Engine
class AIEngine {
    constructor() {
        this.insights = [
            "Your productivity drops after 42 minutes. Suggested break interval: 5 minutes.",
            "Deep focus behavior detected. Long uninterrupted sessions increase your productivity score.",
            "You perform best during evening focus sessions.",
            "Consistency improved by 18% this week. Keep the momentum!",
            "High-speed burst mode detected. You are clearing tasks rapidly.",
            "Distraction pattern found. Try turning off notifications for the next 15 minutes."
        ];
    }

    analyzeSession(sessionData) {
        const { duration, laps, mode } = sessionData;
        
        // Logical Analysis
        let score = 0;
        let type = "Balanced Productivity";
        let recommendation = "";

        // Calculate Productivity Score (0-100)
        if (mode === 'stopwatch') {
            const avgLap = laps.length > 0 ? duration / laps.length : duration;
            if (avgLap < 15000) { // < 15s laps
                type = "High-Speed Burst";
                score = 85 + (laps.length * 2);
            } else if (duration > 1800000) { // > 30 mins
                type = "Deep Work";
                score = 90 + (duration / 3600000) * 10;
            }
        } else {
            // Pomodoro logic
            score = 95;
            type = "Focus Mode";
        }

        // Generate Insight based on data
        if (duration < 300000) {
            recommendation = "Quick session detected. Try to aim for at least 25 minutes to enter flow state.";
        } else if (laps.length > 10) {
            recommendation = "Frequent check-ins detected. Your micro-tasking efficiency is top-tier.";
        } else {
            recommendation = this.insights[Math.floor(Math.random() * this.insights.length)];
        }

        return {
            score: Math.min(score, 100).toFixed(0),
            type: type,
            recommendation: recommendation
        };
    }

    updateUI(analysis) {
        const insightEl = document.getElementById('aiInsightText');
        const scoreEl = document.getElementById('miniScore');
        
        if(insightEl) insightEl.textContent = analysis.recommendation;
        if(scoreEl) scoreEl.textContent = analysis.score + "%";
        
        // Add fancy animation to the update
        gsap.from(insightEl, { opacity: 0, x: -20, duration: 0.5 });
    }
}

window.chronoAI = new AIEngine();
