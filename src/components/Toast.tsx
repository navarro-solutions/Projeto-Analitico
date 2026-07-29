import { useEffect, useRef, useState } from 'react';
import { setToastListener } from '../lib/toast';

export function Toast() {
  const [msg, setMsg] = useState('');
  const [show, setShow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    setToastListener((m) => {
      setMsg(m);
      setShow(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setShow(false), 2600);
    });
    return () => setToastListener(null);
  }, []);

  return <div className={`toast${show ? ' show' : ''}`}>{msg}</div>;
}
