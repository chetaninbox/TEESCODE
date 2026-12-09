import { useState, FormEvent } from 'react';
import { 
  Mail, Phone, MapPin, Send, MessageSquare, Check, Sparkles, 
  Clock, ShieldAlert, BadgeInfo
} from 'lucide-react';

export default function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Bulk Merchandise Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // WhatsApp chat simulation
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatLog, setChatLog] = useState<{ sender: 'user' | 'agent'; text: string; time: string }[]>([
    { sender: 'agent', text: 'Namaste! Welcome to teescode.store. I am Raghav, your corporate accounts expert. How can I help you customize your merchandise today?', time: 'Just now' }
  ]);

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      alert('Please fill out all required contact fields.');
      return;
    }
    setSubmitted(true);
  };

  const handleSendChat = (e: FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userMsg = chatMessage;
    setChatMessage('');
    
    // Add User message
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatLog(prev => [...prev, { sender: 'user', text: userMsg, time: now }]);

    // Simulate Agent Auto Response with 3D Mockup options
    setTimeout(() => {
      setChatLog(prev => [...prev, { 
        sender: 'agent', 
        text: `Understood! Let me review your request. I can immediately generate a 3D digital mockup of your corporate logo on our Premium vacuum flasks or Polos. Would you like to share your vector logo via email at corporate@brandora.in?`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 1200);
  };

  return (
    <section className="py-12 bg-slate-50 min-h-screen text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1 px-3 py-1 bg-orange-50 rounded-full border border-orange-100 text-xs font-bold text-orange-600 mb-3 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>24/7 Corporate Desk</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-none mb-3">
            Connect With teescode.store Experts
          </h1>
          <p className="text-sm text-slate-500 font-light leading-relaxed">
            Have questions about fabric GSM, laser debossing setups, multi-city split shipments, or custom welcome box configurations? Reach out and get answered in minutes.
          </p>
        </div>

        {/* Content Split: Form & Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          
          {/* Left Panel: Contact info & Map (SPAN 7) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Contact details card */}
            <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <span className="p-2.5 rounded-xl bg-slate-100 text-slate-700 inline-block mb-2">
                  <Phone className="w-4 h-4" />
                </span>
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Phone Support</span>
                <p className="text-xs font-bold text-slate-900 mt-1">+91 91234 56789</p>
                <p className="text-[10px] text-slate-400">Mon-Sat, 9:00 AM - 7:00 PM</p>
              </div>

              <div className="space-y-1">
                <span className="p-2.5 rounded-xl bg-orange-50 text-orange-600 inline-block mb-2">
                  <Mail className="w-4 h-4" />
                </span>
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Corporate Mail</span>
                <p className="text-xs font-bold text-slate-900 mt-1">corporate@brandora.in</p>
                <p className="text-[10px] text-slate-400">Response time under 20 mins</p>
              </div>

              <div className="space-y-1">
                <span className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 inline-block mb-2">
                  <MapPin className="w-4 h-4" />
                </span>
                <span className="text-[10px] font-bold text-slate-400 block uppercase">National HQ</span>
                <p className="text-xs font-bold text-slate-900 mt-1">Okhla Phase-III, New Delhi</p>
                <p className="text-[10px] text-slate-400">Industrial Printing Hub</p>
              </div>
            </div>

            {/* Simulated Styled Google Maps Frame */}
            <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 relative overflow-hidden">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Regional Fulfillment Offices:</h3>
                  <p className="text-[10px] text-slate-400">We ship from decentralized production centers in Delhi, Mumbai, and Bangalore</p>
                </div>
              </div>

              {/* Stylized vector map canvas */}
              <div className="aspect-[16/9] bg-slate-100 rounded-2xl relative border border-slate-200 overflow-hidden flex items-center justify-center">
                <img 
                  src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=700&h=400" 
                  alt="Corporate location map representation" 
                  className="w-full h-full object-cover filter brightness-[0.8] grayscale-[0.25]"
                  referrerPolicy="no-referrer"
                />

                {/* Pin labels overlay */}
                <div className="absolute top-1/4 left-1/3 flex flex-col items-center">
                  <div className="bg-slate-950 text-white font-mono font-bold text-[9px] py-1 px-2 rounded shadow-md border border-slate-800">
                    Delhi NCR Unit
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-orange-500 ring-4 ring-orange-500/25 mt-1 animate-ping" />
                </div>

                <div className="absolute bottom-1/3 left-1/4 flex flex-col items-center">
                  <div className="bg-slate-950 text-white font-mono font-bold text-[9px] py-1 px-2 rounded shadow-md border border-slate-800">
                    Mumbai Office
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-900 ring-4 ring-slate-900/25 mt-1" />
                </div>

                <div className="absolute bottom-1/4 right-1/3 flex flex-col items-center">
                  <div className="bg-slate-950 text-white font-mono font-bold text-[9px] py-1 px-2 rounded shadow-md border border-slate-800">
                    Bangalore Center
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-900 ring-4 ring-slate-900/25 mt-1" />
                </div>
              </div>
            </div>

          </div>

          {/* Right Panel: Interactive contact form (SPAN 5) */}
          <div className="lg:col-span-5">
            {submitted ? (
              <div className="bg-white rounded-3xl p-8 shadow-md border border-slate-100 text-center animate-in fade-in duration-300">
                <div className="w-14 h-14 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-5 border border-emerald-100">
                  <Check className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-1">Message Dispatched!</h3>
                <p className="text-xs text-slate-400 mb-6">Thank you, {name}. Our client onboarding team will connect with you on {email} in less than 20 minutes with fabric details and custom rates.</p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-all shadow-sm"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100">
                <h3 className="text-sm font-bold text-slate-900 mb-1">General Inquiries / Support:</h3>
                <p className="text-[11px] text-slate-400 mb-4">Feel free to drops us a line; we respond quickly with details and catalogs</p>

                <form onSubmit={handleSendMessage} className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Full Name *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Meenakshi Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Corporate Email *</label>
                    <input 
                      type="email" 
                      required
                      placeholder="e.g. sharma@techmahindra.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Subject of Discussion</label>
                    <select 
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    >
                      <option value="Bulk Merchandise Inquiry">Bulk Merchandise Inquiry</option>
                      <option value="Employee Welcome Kits Customization">Employee Welcome Kits Customization</option>
                      <option value="GST Billing & HSN codes Help">GST Billing & HSN codes Help</option>
                      <option value="Physical samples request">Physical samples request</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Detailed Message *</label>
                    <textarea 
                      required
                      placeholder="e.g. We require 450 units of customized thermal vacuum flasks and polo t-shirts before our onboarding cycle on August 15..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={4}
                      className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Dispatch Support Message</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>

        </div>

        {/* Live Floating Simulated WhatsApp Desk Toggle */}
        <div className="border border-emerald-100 bg-emerald-50/40 rounded-3xl p-6 shadow-sm relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex gap-4 items-start text-left">
            <span className="p-3 bg-emerald-500 text-white rounded-full inline-flex items-center justify-center">
              <MessageSquare className="w-6 h-6" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Need Immediate Assistance on WhatsApp?</h3>
              <p className="text-xs text-slate-500 font-light mt-0.5">Toggle our live chatbot simulation to verify fabric certifications or receive custom quotes instantly.</p>
            </div>
          </div>
          <button 
            onClick={() => setShowChat(!showChat)}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <span>{showChat ? 'Close Chatbot Sandbox' : 'Initiate Chat Sandbox'}</span>
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>

        {/* Chatbot Sandbox Drawer If active */}
        {showChat && (
          <div className="max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden mt-6 mx-auto animate-in fade-in duration-300">
            {/* Chatbot header */}
            <div className="bg-emerald-600 text-white p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm">R</div>
              <div>
                <span className="font-bold text-xs block">Raghav - teescode.store Executive</span>
                <span className="text-[9px] text-emerald-100 block">Typical response: 1 sec</span>
              </div>
            </div>

            {/* Logs area */}
            <div className="p-4 space-y-3 max-h-[250px] overflow-y-auto bg-slate-50">
              {chatLog.map((log, idx) => (
                <div key={idx} className={`flex flex-col ${log.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`p-2.5 rounded-2xl max-w-[85%] text-xs text-left shadow-xs ${
                    log.sender === 'user' ? 'bg-slate-900 text-white' : 'bg-white border text-slate-800'
                  }`}>
                    {log.text}
                  </div>
                  <span className="text-[8px] text-slate-400 mt-0.5">{log.time}</span>
                </div>
              ))}
            </div>

            {/* Input form */}
            <form onSubmit={handleSendChat} className="p-3 border-t flex gap-2">
              <input 
                type="text" 
                placeholder="Type details (e.g. MOQ for Mugs?)..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                className="flex-1 px-3 py-1.5 text-xs border rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
              <button 
                type="submit"
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
              >
                Send
              </button>
            </form>
          </div>
        )}

      </div>
    </section>
  );
}
