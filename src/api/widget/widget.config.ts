export const DEFAULT_WIDGET_CONFIG = {
  // Configurações básicas
  title: 'Ask AI',
  welcomeMessage: 'Olá! Como posso ajudá-lo hoje?',
  placeholder: 'Digite sua mensagem...',
  
  // Configurações visuais
  primaryColor: '#000000',
  secondaryColor: '#F3F4F6',
  textColor: '#FFFFFF',
  borderRadius: '14',
  position: 'bottom-right',
  size: 'medium',
  
  // Configurações de comportamento
  autoOpen: false,
  autoOpenDelay: 2000,
  showTyping: true,
  enableSound: true,
  enableEmojis: true,
  
  // Configurações de funcionalidade
  enableHistory: true,
  enableShare: true,
  enableSettings: true,
  enableFileUpload: true,
  allowedFileTypes: 'image/*,.pdf,.doc,.docx',
  maxFileSize: 10,
  
  // Configurações de tamanho
  width: 384,
  height: '100vh',
  maxWidth: 90,
  maxHeight: 100,
  
  // Configurações de animação
  enableAnimations: true,
  animationDuration: 300,
  
  // Configurações de notificação
  enableNotifications: true,
  notificationSound: false,
  
  // Configurações de tema
  theme: 'light',
  
  // Configurações de idioma
  language: 'pt-BR',
  
  // Configurações de acessibilidade
  enableKeyboardNavigation: true,
  enableScreenReader: true,
  
  // Configurações de privacidade
  enableAnalytics: false,
  enableCookies: true,
  
  // Configurações de integração
  enableWebhook: false,
  webhookUrl: undefined,
  
  // Configurações de personalização
  customCss: undefined,
  customJs: undefined,
  
  // Configurações adicionais
  subtitle: 'Estamos aqui para ajudar',
  avatar: '',
  showBranding: true,
  maxMessages: 100,
  sessionTimeout: 30,
};

