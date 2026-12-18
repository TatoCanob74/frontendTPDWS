import { useEffect, useRef, forwardRef, useImperativeHandle, useState } from "react";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;

const Turnstile = forwardRef(({ onVerify, onExpire, onError, action }, ref) => {
  const turnstileRef = useRef(null);
  const widgetIdRef = useRef(null);
  const callbacks = useRef({ onVerify, onExpire, onError });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    callbacks.current = { onVerify, onExpire, onError };
  }, [onVerify, onExpire, onError]);

  useEffect(() => {
    // Sin la clave del sitio, turnstile.render tira una excepción que deja la página en blanco
    if (!SITE_KEY) {
      console.error("Falta VITE_TURNSTILE_SITE_KEY en el .env del frontend");
      setFailed(true);
      return;
    }

    if (!window.turnstile) {
      console.error("Turnstile no está cargado");
      setFailed(true);
      return;
    }

    try {
      widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: SITE_KEY,
        theme: "light",
        action: action,
        callback: (token) => callbacks.current.onVerify?.(token),
        'expired-callback': () => callbacks.current.onExpire?.(),
        'error-callback': () => callbacks.current.onError?.()
      });
    } catch (err) {
      console.error("No se pudo mostrar Turnstile:", err.message);
      setFailed(true);
      return;
    }

    return () => {
      if (widgetIdRef.current !== null) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [action]);

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (window.turnstile && widgetIdRef.current !== null) {
        window.turnstile.reset(widgetIdRef.current);
      }
    }
  }), []);

  if (failed) {
    return (
      <div className="alert alert--error" role="alert">
        No pudimos cargar la verificación anti-robots. Recargá la página e intentá de nuevo.
      </div>
    );
  }

  return <div ref={turnstileRef}></div>;
});

export default Turnstile;
