
import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth } from '../services/firebase';
import LogoComponent from './LogoComponent';

const AuthLayout: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('E-mail ou senha incorretos.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Este e-mail já está em uso.');
      } else if (err.code === 'auth/weak-password') {
        setError('A senha deve ter pelo menos 6 caracteres.');
      } else {
        setError('Ocorreu um erro ao processar sua solicitação.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      setError('Informe seu e-mail para recuperar a senha.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage('Link de recuperação enviado para seu e-mail.');
    } catch (err) {
      setError('Erro ao enviar e-mail de recuperação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#162a64] p-4 relative overflow-hidden font-montserrat">
      {/* Elementos decorativos de fundo */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/20 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-400/10 rounded-full blur-[120px]"></div>
      
      <div className="w-full max-w-md z-10 animate-in fade-in zoom-in-95 duration-500">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[40px] p-8 shadow-2xl">
          <div className="flex flex-col items-center mb-10">
            <LogoComponent type="orbit" size="lg" className="mb-4" />
            <h1 className="text-2xl font-black italic text-white uppercase tracking-tighter leading-none">
              CELCIR <span className="text-cyan-400">LOG</span>
            </h1>
            <p className="text-[8px] font-black text-white/40 uppercase tracking-[0.5em] mt-2">SISTEMA DE GESTÃO LOGÍSTICA</p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-cyan-400 uppercase ml-2 tracking-widest">E-mail Corporativo</label>
              <div className="relative">
                <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-white/30 text-xs"></i>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-11 pr-4 text-white text-sm outline-none focus:border-cyan-400/50 transition-all placeholder:text-white/20"
                  placeholder="exemplo@celcir.com.br"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-cyan-400 uppercase ml-2 tracking-widest">Senha de Acesso</label>
              <div className="relative">
                <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-white/30 text-xs"></i>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-3.5 pl-11 pr-4 text-white text-sm outline-none focus:border-cyan-400/50 transition-all placeholder:text-white/20"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-rose-500/20 border border-rose-500/50 text-rose-200 text-[10px] font-bold p-3 rounded-xl flex items-center gap-2 animate-shake">
                <i className="fas fa-exclamation-circle"></i>
                {error}
              </div>
            )}

            {message && (
              <div className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 text-[10px] font-bold p-3 rounded-xl flex items-center gap-2">
                <i className="fas fa-check-circle"></i>
                {message}
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-600 text-[#162a64] font-black uppercase py-4 rounded-2xl shadow-xl shadow-cyan-500/20 transition-all active:scale-95 text-xs tracking-widest mt-4"
            >
              {loading ? <i className="fas fa-spinner fa-spin mr-2"></i> : null}
              {isLogin ? 'Entrar no Sistema' : 'Criar minha Conta'}
            </button>
          </form>

          <div className="mt-8 flex flex-col items-center gap-4">
            <button 
              onClick={() => setIsLogin(!isLogin)} 
              className="text-[10px] font-bold text-white/60 hover:text-white transition-colors uppercase tracking-widest"
            >
              {isLogin ? 'Ainda não tem conta? Cadastre-se' : 'Já possui conta? Faça Login'}
            </button>
            
            {isLogin && (
              <button 
                onClick={handleResetPassword}
                className="text-[9px] font-bold text-cyan-400/80 hover:text-cyan-400 transition-colors uppercase tracking-tighter"
              >
                Esqueci minha senha
              </button>
            )}
          </div>
        </div>
        
        <p className="text-center text-[9px] text-white/20 mt-8 font-bold uppercase tracking-[0.2em]">
          &copy; 2026 Celcir Transportes LTDA - v4.4.2
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;
