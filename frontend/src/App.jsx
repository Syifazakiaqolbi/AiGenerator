import { useState, useEffect, useRef } from "react";
import { generateInvitation, publishInvitation, getInvitation } from "./services/api";

// ==================== MAIN APP ====================
function App() {
  const [currentPage, setCurrentPage] = useState("landing"); // landing | success | invitation
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Form data
  const [formData, setFormData] = useState({
    eventType: "Wedding",
    theme: "elegant",
    hostNames: "",
    dateTime: "",
    tone: "formal",
    venueName: "",
    venueAddress: "",
    mapsLink: "",
    dressCode: "",
    language: "id",
    music: "wedding1",
  });
  
  // AI variations
  const [variations, setVariations] = useState([]);
  const [selectedVariation, setSelectedVariation] = useState(0);
  
  // Guest list
  const [guestList, setGuestList] = useState("");
  
  // Published data
  const [publishedData, setPublishedData] = useState(null);
  
  // Invitation view data
  const [invitationData, setInvitationData] = useState(null);
  const [showMainInvitation, setShowMainInvitation] = useState(false);

  // Check URL for invitation parameters on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const inviteSlug = urlParams.get("invite");
    const guestSlug = urlParams.get("to");
    
    if (inviteSlug && guestSlug) {
      loadInvitation(inviteSlug, guestSlug);
    }
  }, []);

  const loadInvitation = async (inviteSlug, guestSlug) => {
    try {
      const data = await getInvitation(inviteSlug, guestSlug);
      setInvitationData(data);
      setCurrentPage("invitation");
    } catch (err) {
      setError(err.message);
    }
  };

  const updateForm = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleGenerateAI = async () => {
    // Validate required fields
    const required = ["hostNames", "dateTime", "venueName", "venueAddress", "dressCode"];
    for (const field of required) {
      if (!formData[field]) {
        setError(`Please fill in ${field}`);
        return;
      }
    }

    setLoading(true);
    setError("");

    try {
      const response = await generateInvitation(formData);
      setVariations(response.variations);
      setSelectedVariation(0);
      setCurrentStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    const guests = guestList.split("\n").filter(line => line.trim());
    
    if (guests.length === 0) {
      setError("Please enter at least one guest name");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await publishInvitation(
        formData,
        variations,
        selectedVariation,
        guests
      );
      setPublishedData(response);
      setCurrentPage("success");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showToast("Link copied!");
  };

  const showToast = (message) => {
    const toast = document.createElement("div");
    toast.className = "fixed bottom-4 right-4 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg z-50";
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  };

  // ==================== RENDER ====================
  if (currentPage === "invitation" && invitationData) {
    return (
      <InvitationPage
        data={invitationData}
        showMain={showMainInvitation}
        onOpen={() => setShowMainInvitation(true)}
      />
    );
  }

  if (currentPage === "success" && publishedData) {
    return (
      <SuccessPage
        data={publishedData}
        onCopy={copyToClipboard}
        onCreateNew={() => window.location.reload()}
      />
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="py-6 px-6 border-b border-amber-200/50 bg-white/50 backdrop-blur">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <i className="fas fa-heart text-white"></i>
            </div>
            <h1 className="text-xl font-bold text-gray-800">AI Invitation Generator</h1>
          </div>
          <i className="fas fa-sparkles text-amber-500"></i>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-elegant text-gray-800 mb-4">Create Beautiful Invitations</h2>
          <p className="text-gray-600 text-lg">AI-powered personalized invitations with live shareable links</p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 ${currentStep >= 1 ? "text-primary" : "text-gray-400"}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 1 ? "bg-primary text-white" : "bg-gray-200"}`}>1</div>
              <span className="font-medium">Event Details</span>
            </div>
            <div className="w-12 h-0.5 bg-gray-300"></div>
            <div className={`flex items-center gap-2 ${currentStep >= 2 ? "text-primary" : "text-gray-400"}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 2 ? "bg-primary text-white" : "bg-gray-200"}`}>2</div>
              <span className="font-medium">Preview & Publish</span>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
            <i className="fas fa-exclamation-circle mr-2"></i>
            {error}
          </div>
        )}

        {/* Step 1: Event Form */}
        {currentStep === 1 && (
          <div className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
            <h3 className="text-2xl font-elegant text-gray-800 mb-4">Event Information</h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Event Type *</label>
                <select
                  value={formData.eventType}
                  onChange={(e) => updateForm("eventType", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="Wedding">Wedding</option>
                  <option value="Engagement">Engagement</option>
                  <option value="Birthday">Birthday</option>
                  <option value="Anniversary">Anniversary</option>
                  <option value="Graduation">Graduation</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Theme *</label>
                <select
                  value={formData.theme}
                  onChange={(e) => updateForm("theme", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="minimalist">Minimalist</option>
                  <option value="elegant">Elegant</option>
                  <option value="modern">Modern</option>
                  <option value="floral">Floral</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Host Names *</label>
              <input
                type="text"
                value={formData.hostNames}
                onChange={(e) => updateForm("hostNames", e.target.value)}
                placeholder="e.g., John & Jane"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date & Time *</label>
                <input
                  type="datetime-local"
                  value={formData.dateTime}
                  onChange={(e) => updateForm("dateTime", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tone *</label>
                <select
                  value={formData.tone}
                  onChange={(e) => updateForm("tone", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="formal">Formal</option>
                  <option value="casual">Casual</option>
                  <option value="poetic">Poetic</option>
                  <option value="elegant">Elegant</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Venue Name *</label>
              <input
                type="text"
                value={formData.venueName}
                onChange={(e) => updateForm("venueName", e.target.value)}
                placeholder="e.g., Grand Ballroom Hotel"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Venue Address *</label>
              <textarea
                value={formData.venueAddress}
                onChange={(e) => updateForm("venueAddress", e.target.value)}
                rows={3}
                placeholder="Full address"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Google Maps Link</label>
              <input
                type="url"
                value={formData.mapsLink}
                onChange={(e) => updateForm("mapsLink", e.target.value)}
                placeholder="https://maps.google.com/..."
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Dress Code *</label>
              <input
                type="text"
                value={formData.dressCode}
                onChange={(e) => updateForm("dressCode", e.target.value)}
                placeholder="e.g., Formal, Casual, Traditional"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Language *</label>
                <select
                  value={formData.language}
                  onChange={(e) => updateForm("language", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="id">Bahasa Indonesia</option>
                  <option value="en">English</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Background Music</label>
                <select
                  value={formData.music}
                  onChange={(e) => updateForm("music", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="wedding1">Wedding Song 1</option>
                  <option value="wedding2">Wedding Song 2</option>
                  <option value="instrumental">Instrumental</option>
                  <option value="none">No Music</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerateAI}
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-semibold hover:shadow-lg transition-shadow flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="spinner w-5 h-5 border-2"></div>
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <i className="fas fa-sparkles"></i>
                  <span>Generate AI Content</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Step 2: Preview & Guest List */}
        {currentStep === 2 && (
          <div className="space-y-8">
            {/* Variation Selector */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-2xl font-elegant text-gray-800 mb-4">Choose Your Style</h3>
              <div className="grid md:grid-cols-3 gap-4">
                {variations.map((v, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedVariation(idx)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedVariation === idx
                        ? "border-primary bg-amber-50"
                        : "border-gray-200 hover:border-primary"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        selectedVariation === idx ? "bg-primary text-white" : "bg-gray-200"
                      }`}>
                        {idx + 1}
                      </div>
                      <span className="font-medium text-gray-700">Variation {idx + 1}</span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-3">{v.hero.headline}</p>
                    <p className="text-xs text-primary mt-2">{v.style}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Guest List Input */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-2xl font-elegant text-gray-800 mb-4">Guest List</h3>
              <p className="text-gray-600 mb-4">Enter one name per line. Each guest will get a personalized link.</p>
              <textarea
                value={guestList}
                onChange={(e) => setGuestList(e.target.value)}
                rows={8}
                placeholder={"Bapak Ahmad Santoso\nIbu Siti Nurhaliza\nSdr. Budi Pratama\nSdri. Dewi Lestari"}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent font-mono text-sm"
              />
              <p className="text-sm text-gray-500 mt-2">
                {guestList.split("\n").filter(l => l.trim()).length} guests
              </p>
            </div>

            {/* Preview */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-2xl font-elegant text-gray-800 mb-4">Preview Invitation</h3>
              {variations[selectedVariation] && (
                <div className="bg-gradient-to-br from-amber-50 to-rose-50 rounded-xl p-8 text-center">
                  <p className="text-primary font-medium tracking-widest mb-2">PREVIEW</p>
                  <h2 className="text-3xl font-script text-gray-800 mb-4">
                    {variations[selectedVariation].hero.headline}
                  </h2>
                  <p className="text-gray-600 mb-4">
                    {variations[selectedVariation].hero.subheadline}
                  </p>
                  <div className="border-t border-amber-200 pt-4">
                    <p className="font-semibold">{variations[selectedVariation].event.title}</p>
                    <p className="text-gray-600">{variations[selectedVariation].event.date}</p>
                    <p className="text-gray-600">{variations[selectedVariation].event.venue}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => setCurrentStep(1)}
                className="flex-1 py-4 border-2 border-primary text-primary rounded-xl font-semibold hover:bg-amber-50 transition-colors"
              >
                Back
              </button>
              <button
                onClick={handlePublish}
                disabled={loading}
                className="flex-1 py-4 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-semibold hover:shadow-lg transition-shadow flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="spinner w-5 h-5 border-2"></div>
                    <span>Publishing...</span>
                  </>
                ) : (
                  <>
                    <i className="fas fa-paper-plane"></i>
                    <span>Publish Invitation</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}


// ==================== SUCCESS PAGE ====================
function SuccessPage({ data, onCopy, onCreateNew }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-rose-50 py-12 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <i className="fas fa-check-circle text-6xl text-green-500 mb-4"></i>
          <h1 className="text-4xl font-elegant text-gray-800 mb-4">Invitation Published!</h1>
          <p className="text-gray-600">Your invitation is live. Share the personalized links with your guests.</p>
        </div>

        {/* Main Link */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-elegant text-gray-800 mb-6">Main Invitation Link</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={data.main_link}
              readOnly
              className="flex-1 px-4 py-3 border rounded-lg bg-gray-50 text-sm"
            />
            <button
              onClick={() => onCopy(data.main_link)}
              className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
            >
              <i className="fas fa-copy"></i>
            </button>
          </div>
        </div>

        {/* Guest Links */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-elegant text-gray-800 mb-6">
            Personalized Guest Links ({data.total_guests})
          </h2>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {data.guest_links.map((guest, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <i className="fas fa-link text-primary flex-shrink-0"></i>
                <span className="flex-1 text-gray-700 font-medium">{guest.name}</span>
                <input
                  type="text"
                  value={guest.link}
                  readOnly
                  className="flex-1 px-3 py-2 text-sm border rounded bg-white"
                />
                <button
                  onClick={() => onCopy(guest.link)}
                  className="px-4 py-2 bg-primary text-white rounded hover:bg-primary-dark transition-colors"
                >
                  <i className="fas fa-copy"></i>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex gap-4 justify-center">
          <button
            onClick={() => window.print()}
            className="px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors flex items-center gap-2"
          >
            <i className="fas fa-print"></i>
            Print Links
          </button>
          <button
            onClick={onCreateNew}
            className="px-6 py-3 border-2 border-primary text-primary rounded-lg hover:bg-amber-50 transition-colors flex items-center gap-2"
          >
            <i className="fas fa-plus"></i>
            Create New
          </button>
        </div>
      </div>
    </div>
  );
}


// ==================== INVITATION PAGE (GUEST VIEW) ====================
function InvitationPage({ data, showMain, onOpen }) {
  const [isMuted, setIsMuted] = useState(false);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const audioRef = useRef(null);

  // Start countdown
  useEffect(() => {
    if (!data.date_time) return;
    
    const target = new Date(data.date_time).getTime();
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = target - now;

      if (distance > 0) {
        setCountdown({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [data.date_time]);

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.play();
      } else {
        audioRef.current.pause();
      }
      setIsMuted(!isMuted);
    }
  };

  const handleOpen = () => {
    onOpen();
    if (audioRef.current) {
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(() => {});
    }
  };

  const shareInvitation = () => {
    if (navigator.share) {
      navigator.share({
        title: "You're Invited!",
        text: `${data.guest_name}, you're invited!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const names = data.host_names.split("&").map(n => n.trim());
  const v = data.variation;

  if (!showMain) {
    // Opening Page
    return (
      <div className="min-h-screen gradient-bg flex flex-col items-center justify-center p-6 text-center">
        <div className="w-28 h-28 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-2xl animate-float">
          <i className="fas fa-heart text-white text-4xl"></i>
        </div>
        
        <div className="space-y-4 mt-8">
          <p className="text-primary font-medium tracking-widest">YOU'RE INVITED</p>
          <h1 className="text-5xl md:text-7xl font-script text-gray-800">{v.hero.headline}</h1>
          
          <div className="pt-8 space-y-2">
            <p className="text-gray-600">Dear</p>
            <p className="text-2xl font-semibold text-gray-800">{data.guest_name}</p>
          </div>
        </div>

        <button
          onClick={handleOpen}
          className="mt-8 px-8 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-full font-medium shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
        >
          🌸 Open Invitation
        </button>
        
        <p className="text-sm text-gray-500 pt-8">✨ AI-Powered Invitation</p>

        <audio ref={audioRef} loop>
          <source src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" type="audio/mpeg" />
        </audio>
      </div>
    );
  }

  // Main Invitation Content
  return (
    <div className="min-h-screen gradient-bg">
      {/* Music Control */}
      <button
        onClick={toggleMusic}
        className="fixed top-4 right-4 z-50 p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-shadow"
      >
        <i className={`fas ${isMuted ? "fa-volume-mute text-gray-400" : "fa-volume-up text-primary"}`}></i>
      </button>

      {/* Share Button */}
      <button
        onClick={shareInvitation}
        className="fixed top-4 left-4 z-50 p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-shadow"
      >
        <i className="fas fa-share-alt text-primary"></i>
      </button>

      {/* Hero Section */}
      <section className="min-h-screen flex flex-col items-center justify-center p-6 text-center animate-fade-in">
        <p className="text-primary font-medium tracking-widest mb-4">THE {data.event_type.toUpperCase()} OF</p>
        <h1 className="text-6xl md:text-8xl font-script text-gray-800">{names[0] || "John"}</h1>
        <p className="text-4xl text-primary my-2">&</p>
        <h1 className="text-6xl md:text-8xl font-script text-gray-800">{names[1] || "Jane"}</h1>
        
        <div className="pt-12 max-w-md">
          <p className="text-gray-600 mb-4">Assalamualaikum Wr.Wb</p>
          <p className="text-gray-700 leading-relaxed">{v.hero.subheadline}</p>
        </div>

        <div className="pt-12 animate-float">
          <i className="fas fa-chevron-down text-primary text-2xl"></i>
        </div>
      </section>

      {/* Event Details */}
      <section className="py-16 px-6 bg-gradient-to-br from-amber-100 to-rose-100 text-center">
        <h2 className="text-4xl font-elegant text-gray-800 mb-8">{v.event.title}</h2>
        
        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <i className="fas fa-calendar text-4xl text-primary mb-3"></i>
            <p className="text-xl font-semibold text-gray-800">{v.event.date}</p>
            <p className="text-gray-600">{v.event.time}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <i className="fas fa-map-marker-alt text-4xl text-secondary mb-3"></i>
            <p className="font-semibold text-gray-800">{v.event.venue}</p>
            <p className="text-gray-600 text-sm">{v.event.address}</p>
          </div>
        </div>

        {data.maps_link && (
          <a
            href={data.maps_link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-green-600 text-white rounded-full hover:bg-green-700 transition"
          >
            <i className="fas fa-map"></i> Open Google Maps
          </a>
        )}
      </section>

      {/* Countdown */}
      <section className="py-16 px-6 text-center">
        <h3 className="text-2xl font-elegant mb-8 text-gray-800">
          {data.language === "id" ? "Menuju Hari Bahagia" : "Counting Down"}
        </h3>
        <div className="grid grid-cols-4 gap-4 max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-4">
            <p className="text-3xl font-bold text-primary">{String(countdown.days).padStart(2, '0')}</p>
            <p className="text-gray-600 text-sm">{data.language === "id" ? "Hari" : "Days"}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-4">
            <p className="text-3xl font-bold text-primary">{String(countdown.hours).padStart(2, '0')}</p>
            <p className="text-gray-600 text-sm">{data.language === "id" ? "Jam" : "Hours"}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-4">
            <p className="text-3xl font-bold text-primary">{String(countdown.minutes).padStart(2, '0')}</p>
            <p className="text-gray-600 text-sm">{data.language === "id" ? "Menit" : "Minutes"}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-4">
            <p className="text-3xl font-bold text-primary">{String(countdown.seconds).padStart(2, '0')}</p>
            <p className="text-gray-600 text-sm">{data.language === "id" ? "Detik" : "Seconds"}</p>
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="py-16 px-6 text-center bg-gradient-to-br from-amber-100 to-rose-100">
        <p className="text-gray-700 max-w-2xl mx-auto leading-relaxed">
          {v.closing.message}
        </p>
        <h2 className="text-5xl font-script text-gray-800 mt-6">{v.closing.signature}</h2>
        
        <div className="pt-12">
          <button
            onClick={shareInvitation}
            className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-full hover:bg-green-700"
          >
            <i className="fas fa-share-alt"></i> Share Invitation
          </button>
          <p className="text-sm text-gray-500 mt-4">✨ Created with AI Invitation Generator</p>
        </div>
      </section>

      <audio ref={audioRef} loop>
        <source src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" type="audio/mpeg" />
      </audio>
    </div>
  );
}

export default App;
