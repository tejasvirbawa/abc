import { messaging } from './firebase';
import { getToken, onMessage } from 'firebase/messaging';

export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.log('This browser does not support desktop notification');
    return null;
  }

  const permission = await Notification.requestPermission();
  if (permission === 'granted') {
    console.log('Notification permission granted.');
    if (messaging) {
      try {
        const currentToken = await getToken(messaging, { vapidKey: 'YOUR_PUBLIC_VAPID_KEY_HERE' }); // Note: We might not have a VAPID key in this environment, this might fail.
        if (currentToken) {
          console.log('FCM Token:', currentToken);
          return currentToken;
        } else {
          console.log('No registration token available. Request permission to generate one.');
        }
      } catch (err) {
        console.log('An error occurred while retrieving token. ', err);
      }
    }
  } else {
    console.log('Unable to get permission to notify.');
  }
  return null;
}

export function showLocalNotification(title: string, body: string) {
  if (!('Notification' in window)) return;
  
  // Only show native system notification if the app is in the background
  if (document.visibilityState === 'hidden' && Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: '/icon.png' // Adjust icon path if needed
    });
  }
}

export function setupMessageListener() {
  if (messaging) {
    onMessage(messaging, (payload) => {
      console.log('Message received. ', payload);
      // Customize notification here
      if (payload.notification) {
        showLocalNotification(
          payload.notification.title || 'New Notification', 
          payload.notification.body || ''
        );
      }
    });
  }
}
