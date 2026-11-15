/*
 * Zaid & Camila — Configuração do Convite de Casamento (Estilo Viagem Vintage)
 * Edite estas informações para personalizar os dados do evento.
 */
window.WEDDING_CONFIG = {
  names: 'Zaid e Camila',
  startISO: '2027-03-15T17:30:00-06:00',
  endISO: '2027-03-16T01:00:00-06:00',
  contactWhatsApp: '5511999999999', // Telefone para confirmação via WhatsApp
  weather: {
    latitude: 25.539,
    longitude: -103.441,
    location: 'Torreón, Coahuila · referência demonstrativa',
    isDemo: true
  }, // Substitua pelas coordenadas reais do local para ativar o clima em tempo real
  wishlistURL: '', // Exemplo: https://www.amazon.com.br/hz/wishlist/ls/... ou link do iCasei
  spotifyTrackID: '7D0RhFcb3CrfPuTJ0obrod',
  facebookCazami: 'https://www.facebook.com/',
  gallery: [
    {src: 'assets/ceremonia.webp', alt: 'Noivos juntos à beira do lago', title: 'Nosso Para Sempre'},
    {src: 'assets/anillos.webp', alt: 'Alianças de casamento sobre rosas brancas', title: 'Uma Doce Promessa'},
    {src: 'assets/promesa.webp', alt: 'Troca de alianças e o momento do sim', title: 'O Grande Sim'},
    {src: 'assets/detalle-vintage.webp', alt: 'Detalhe romântico de mãos dadas e alianças', title: 'Amor nos Detalhes'}
  ],
  guestbookLocalStorageKey: 'zaid-camila-vintage-guestbook-pt'
};
