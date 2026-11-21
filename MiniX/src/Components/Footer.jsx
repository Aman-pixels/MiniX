import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-[#1e1f22] text-white pt-20 pb-10 border-t border-[#47484c]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <img src="/minix-logo.svg" alt="MiniX — Future Kinetics" className="h-10 w-auto mb-4" />
          <p className="text-zinc-400 font-mono text-xs uppercase tracking-widest max-w-sm leading-relaxed">
            Engineered for the future. Advanced kinematics and brutalist aesthetics.
          </p>
        </div>

        <div>
          <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/50 mb-5">Support</h3>
          <ul className="space-y-3 text-sm font-bold uppercase tracking-wider text-zinc-400">
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            <li><Link to="/orders" className="hover:text-white transition-colors">Track Orders</Link></li>
            <li><Link to="/about" className="hover:text-white transition-colors">About MiniX</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/50 mb-5">Need help?</h3>
          <p className="text-zinc-400 font-mono text-xs uppercase tracking-widest leading-relaxed mb-5">
            Questions about a product or order? Send a message through the contact form.
          </p>
          <Link to="/contact" className="inline-flex border border-white/30 px-5 py-3 text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors">
            Contact MiniX
          </Link>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 mt-16 pt-6 border-t border-[#47484c] flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-zinc-500 font-mono text-[10px] uppercase tracking-widest">
          © {new Date().getFullYear()} MiniX
        </p>
        <p className="text-zinc-500 font-mono text-[10px] uppercase tracking-widest">
          Designed for the future.
        </p>
      </div>
    </footer>
  );
}
