/**
 * TalentBridge Dashboard - Interactive Logic
 * Use this file to connect the frontend to your backend APIs.
 */

document.addEventListener("DOMContentLoaded", () => {
  console.log("TalentBridge Dashboard Initialized");

  // 1. Skill Confidence Index (SCI)
  const btnViewDetailsSci = document.getElementById("btn-view-details-sci");
  btnViewDetailsSci?.addEventListener("click", () => {
    handleAction(
      "SCI Details",
      "Fetching detailed skill confidence breakdown..."
    );
  });

    // 2. AI Tutor Chat Logic
    const API_BASE_URL = 'http://localhost:5001/api';
    const drawer = document.getElementById('ai-tutor-drawer');
    const overlay = document.getElementById('drawer-overlay');
    const closeBtn = document.getElementById('close-drawer');
    const btnStartLearning = document.getElementById('btn-start-learning');
    const chatInput = document.getElementById('chat-input');
    const btnSendChat = document.getElementById('btn-send-chat');
    const chatMessages = document.getElementById('chat-messages');

    let conversationHistory = [];

    const openTutor = () => {
        drawer?.classList.add('active');
        overlay?.classList.add('active');
    };

    const closeTutor = () => {
        drawer?.classList.remove('active');
        overlay?.classList.remove('active');
    };

    btnStartLearning?.addEventListener('click', openTutor);
    closeBtn?.addEventListener('click', closeTutor);
    overlay?.addEventListener('click', closeTutor);

    // Send Message Logic
    const sendMessage = async () => {
        const text = chatInput.value.trim();
        if (!text) return;

        // Append User Message
        appendMessage('user', text);
        chatInput.value = '';

        // Add loading indicator
        const loadingMsg = appendMessage('ai', 'Thinking...');

        try {
            const response = await fetch(`${API_BASE_URL}/tutor/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text, conversationHistory })
            });

            const data = await response.json();
            
            // Remove loading
            loadingMsg.remove();

            if (data.reply) {
                appendMessage('ai', data.reply);
                conversationHistory.push({ role: 'user', content: text });
                conversationHistory.push({ role: 'assistant', content: data.reply });
            } else {
                appendMessage('ai', "I'm sorry, I'm having trouble connecting to my brain. Please try again later.");
            }
        } catch (error) {
            loadingMsg.remove();
            appendMessage('ai', "Backend connection failed. This is likely because the server isn't running yet! But the frontend is ready.");
            console.error('Chat error:', error);
        }
    };

    btnSendChat?.addEventListener('click', sendMessage);
    chatInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    function appendMessage(role, content) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${role === 'user' ? 'user-msg' : 'ai-msg'}`;
        msgDiv.textContent = content;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return msgDiv;
    }

  // 3. Roadmap
  const btnViewRoadmap = document.getElementById("btn-view-roadmap");
  btnViewRoadmap?.addEventListener("click", () => {
    handleAction("Roadmap", "Loading learning roadmap paths...");
  });

  // 4. Career Path
  const btnExploreCareer = document.getElementById("btn-explore-career");
  btnExploreCareer?.addEventListener("click", () => {
    handleAction("Career Path", "Visualizing career progression trends...");
  });

  // 5. Find Jobs
  const btnBrowseJobs = document.getElementById("btn-browse-jobs");
  btnBrowseJobs?.addEventListener("click", () => {
    handleAction(
      "Find Jobs",
      "Searching for jobs matching your Skill Confidence Index..."
    );
  });

    // 6. Skill Gap Analysis
    const btnRunAnalysis = document.getElementById('btn-run-analysis');
    btnRunAnalysis?.addEventListener('click', async () => {
        handleAction('Gap Analysis', 'Analyzing missing skills and priorities...');
        
        try {
            const response = await fetch(`${API_BASE_URL}/tutor/recommend`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    roleId: 'software-engineer', // Example role
                    skillGaps: ['Data Structures', 'Algorithm Design'] // Dummy gaps
                })
            });
            const data = await response.json();
            console.log('Gap Analysis Result:', data);
        } catch (error) {
            console.error('Gap Analysis error:', error);
        }
    });

  // 7. Skill Freshness Insights
  const btnViewInsights = document.getElementById("btn-view-insights");
  btnViewInsights?.addEventListener("click", () => {
    handleAction(
      "Freshness Insights",
      "Calculating skill decay and retention logs..."
    );
  });

  /**
   * Generic handler for dashboard actions.
   * Replace the alert and console log with your fetch() calls.
   */
  function handleAction(feature, message) {
    console.log(`[ACTION] ${feature}: ${message}`);

    // Visual feedback
    const feedback = document.createElement("div");
    feedback.style.position = "fixed";
    feedback.style.bottom = "20px";
    feedback.style.right = "20px";
    feedback.style.padding = "12px 24px";
    feedback.style.background = "var(--primary-gradient)";
    feedback.style.color = "white";
    feedback.style.borderRadius = "8px";
    feedback.style.boxShadow = "var(--shadow-3d)";
    feedback.style.zIndex = "1000";
    feedback.style.fontSize = "0.875rem";
    feedback.style.fontWeight = "600";
    feedback.textContent = `${feature}: Action Connected! (Check console)`;

    document.body.appendChild(feedback);

    setTimeout(() => {
      feedback.style.opacity = "0";
      feedback.style.transition = "opacity 0.5s ease";
      setTimeout(() => feedback.remove(), 500);
    }, 3000);
  }
});
