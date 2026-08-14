import { useState, useCallback } from 'react';

let toastIdCounter = 0;

export default function useToast() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(function (toast) {
    const id = ++toastIdCounter;
    const newToast = { id, ...toast };
    setToasts(function (prev) { return [...prev, newToast]; });

    setTimeout(function () {
      removeToast(id);
    }, toast.duration || 5000);

    return id;
  }, []);

  const removeToast = useCallback(function (id) {
    setToasts(function (prev) {
      return prev.map(function (t) {
        if (t.id === id) return { ...t, exiting: true };
        return t;
      });
    });
    setTimeout(function () {
      setToasts(function (prev) { return prev.filter(function (t) { return t.id !== id; }); });
    }, 300);
  }, []);

  function success(title, message) {
    return addToast({ type: 'success', title, message });
  }

  function error(title, message) {
    return addToast({ type: 'error', title, message });
  }

  function info(title, message) {
    return addToast({ type: 'info', title, message });
  }

  function warning(title, message) {
    return addToast({ type: 'warning', title, message });
  }

  return { toasts, addToast, removeToast, success, error, info, warning };
}
