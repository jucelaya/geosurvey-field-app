
import React, { useEffect, useState } from 'react';
import { CheckCircleIcon, XCircleIcon, InfoIcon, WarningIcon } from './Icons';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

interface NotificationProps {
  message: string;
  type: NotificationType;
  onDismiss: () => void;
}

export const Notification: React.FC<NotificationProps> = ({ message, type, onDismiss }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onDismiss, 300); // Wait for fade out
    }, 2700);
    return () => clearTimeout(timer);
  }, [message, type, onDismiss]);
  
  const baseClasses = "fixed top-5 right-5 flex items-center p-4 rounded-lg shadow-lg text-white max-w-sm z-50 transition-opacity duration-300";

  const typeClasses = {
    success: "bg-green-600",
    error: "bg-red-600",
    info: "bg-blue-600",
    warning: "bg-yellow-600",
  };

  const Icon = {
    success: <CheckCircleIcon className="w-6 h-6" />,
    error: <XCircleIcon className="w-6 h-6" />,
    info: <InfoIcon className="w-6 h-6" />,
    warning: <WarningIcon className="w-6 h-6" />,
  }[type];

  return (
    <div className={`${baseClasses} ${typeClasses[type]} ${visible ? 'opacity-100' : 'opacity-0'}`}>
      {Icon}
      <p className="ml-3 font-medium">{message}</p>
    </div>
  );
};
