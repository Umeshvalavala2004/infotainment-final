import { useState, useEffect } from "react";
import { Phone, PhoneCall, Users, Clock, Delete } from "lucide-react";
import TopBar from "@/components/TopBar";
import Navigation from "@/components/Navigation";

const PhonePage = () => {
  const [activeTab, setActiveTab] = useState("recent");
  const [dialNumber, setDialNumber] = useState("");
  const [isCalling, setIsCalling] = useState(false);
  const [callTime, setCallTime] = useState(0);

  // ✅ Move recent calls into state so we can update
  const [recentCalls, setRecentCalls] = useState([
    { id: "1", name: "Sarah Johnson", number: "+1 234 567 8901", type: "incoming", time: "2:30 PM", date: "Today" },
    { id: "2", name: "Mike Chen", number: "+1 234 567 8902", type: "outgoing", time: "1:45 PM", date: "Today" },
    { id: "3", name: "Unknown", number: "+1 234 567 8903", type: "missed", time: "12:20 PM", date: "Today" },
  ]);

  const contacts = [
    { id: "1", name: "Sarah Johnson", number: "+1 234 567 8901", favorite: true },
    { id: "2", name: "Mike Chen", number: "+1 234 567 8902", favorite: true },
    { id: "3", name: "Emma Wilson", number: "+1 234 567 8904", favorite: false },
  ];

  const tabs = [
    { id: "recent", label: "Recent", icon: Clock },
    { id: "contacts", label: "Contacts", icon: Users },
    { id: "dial", label: "Dial", icon: Phone },
  ];

  useEffect(() => {
    let timer;
    if (isCalling) {
      timer = setInterval(() => {
        setCallTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isCalling]);

  const handleNumberClick = (num) => {
    setDialNumber((prev) => prev + num);
  };

  const handleDelete = () => {
    setDialNumber((prev) => prev.slice(0, -1));
  };

  // ✅ Call from dial pad
  const handleCall = () => {
    if (dialNumber.trim() === "") return;
    setIsCalling(true);
    setCallTime(0);

    // Add to recent calls
    setRecentCalls((prev) => [
      {
        id: Date.now().toString(),
        name: "Unknown",
        number: dialNumber,
        type: "outgoing",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        date: "Today"
      },
      ...prev
    ]);
  };

  // ✅ Call from contacts
  const handleContactCall = (contact) => {
    setDialNumber(contact.number);
    setIsCalling(true);
    setCallTime(0);

    // Add to recent calls
    setRecentCalls((prev) => [
      {
        id: Date.now().toString(),
        name: contact.name,
        number: contact.number,
        type: "outgoing",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        date: "Today"
      },
      ...prev
    ]);
  };

  const handleEndCall = () => {
    setIsCalling(false);
    setDialNumber("");
    setCallTime(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
    const secs = (seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <Navigation />

      <main className="pt-16 pl-20 p-6">
        <div className="max-w-4xl mx-auto animate-fade-in">
          <h1 className="text-3xl font-bold text-foreground mb-8 glow-text">Phone</h1>

          {/* Tabs */}
          <div className="flex space-x-4 mb-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-lg text-lg transition-all ${
                    activeTab === tab.id
                      ? "bg-accent text-accent-foreground shadow-lg shadow-accent"
                      : "bg-secondary hover:bg-accent/20 text-muted-foreground hover:text-accent"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="glass-card p-6 rounded-xl relative">
            {/* Calling Screen */}
            {isCalling && (
              <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center rounded-xl z-50 animate-fade-in">
                <PhoneCall className="w-16 h-16 text-accent mb-4 animate-pulse" />
                <h2 className="text-2xl font-semibold text-white mb-2">
                  Calling {dialNumber}
                </h2>
                <p className="text-muted-foreground">{formatTime(callTime)}</p>
                <button
                  onClick={handleEndCall}
                  className="mt-6 px-6 py-3 bg-red-600 hover:bg-red-700 rounded-full text-white text-lg shadow-lg"
                >
                  End Call
                </button>
              </div>
            )}

            {activeTab === "recent" && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground mb-4">Recent Calls</h2>
                {recentCalls.map((call) => (
                  <div key={call.id} className="flex items-center justify-between p-4 bg-card rounded-lg hover:bg-card/80 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        call.type === "incoming"
                          ? "bg-green-500/20 text-green-400"
                          : call.type === "outgoing"
                          ? "bg-blue-500/20 text-blue-400"
                          : "bg-red-500/20 text-red-400"
                      }`}>
                        <Phone className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{call.name}</p>
                        <p className="text-sm text-muted-foreground">{call.number}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">{call.time}</p>
                      <p className="text-xs text-muted-foreground">{call.date}</p>
                    </div>
                    <button onClick={() => handleContactCall(call)} className="btn-automotive">
                      <PhoneCall className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "contacts" && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-foreground mb-4">Contacts</h2>
                {contacts.map((contact) => (
                  <div key={contact.id} className="flex items-center justify-between p-4 bg-card rounded-lg hover:bg-card/80 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                        <span className="text-accent font-semibold">{contact.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{contact.name}</p>
                        <p className="text-sm text-muted-foreground">{contact.number}</p>
                      </div>
                    </div>
                    <button onClick={() => handleContactCall(contact)} className="btn-automotive">
                      <PhoneCall className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "dial" && (
              <div className="max-w-md mx-auto">
                <h2 className="text-xl font-semibold text-foreground mb-4 text-center">Dial Pad</h2>
                <div className="bg-card/50 p-4 rounded-lg mb-6 flex items-center justify-between">
                  <input
                    type="text"
                    value={dialNumber}
                    readOnly
                    placeholder="Enter number..."
                    className="w-full bg-transparent text-2xl text-center text-foreground border-none outline-none"
                  />
                  {dialNumber && (
                    <button onClick={handleDelete} className="ml-2 text-muted-foreground hover:text-accent">
                      <Delete className="w-6 h-6" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, "*", 0, "#"].map((key) => (
                    <button
                      key={key}
                      onClick={() => handleNumberClick(key.toString())}
                      className="w-16 h-16 bg-secondary hover:bg-accent/20 rounded-full flex items-center justify-center text-xl font-semibold text-foreground transition-all hover:scale-105"
                    >
                      {key}
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleCall}
                  className="w-full btn-automotive text-lg py-4 flex items-center justify-center"
                >
                  <PhoneCall className="w-5 h-5 mr-2" />
                  Call
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default PhonePage;
