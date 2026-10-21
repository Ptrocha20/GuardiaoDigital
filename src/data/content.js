/* ============================================================
   Conteúdo dos jogos. Tudo o que se lê na app sai daqui: setores,
   perguntas do quiz, pacotes da Firewall e mensagens da Caça ao Phishing.

   Perguntas: `correct` é a resposta certa e `wrong` as erradas. A ordem
   é baralhada em cada jogo, por isso não há «a certa é sempre a primeira».
   ============================================================ */

import { colors } from '../theme.js';

export const SECTORS = [
  { id: 'phishing', name: 'Phishing', tagline: 'Emails, SMS e sites falsos', icon: 'fish', color: colors.cyan },
  { id: 'passwords', name: 'Palavras-passe', tagline: 'Chaves fortes, contas seguras', icon: 'key', color: colors.amber },
  { id: 'malware', name: 'Malware', tagline: 'Vírus, ransomware e spyware', icon: 'bug', color: colors.danger },
  { id: 'networks', name: 'Redes seguras', tagline: 'Wi-Fi, VPN e ligações', icon: 'wifi', color: colors.violet },
  { id: 'backup', name: 'Backup', tagline: 'Nunca percas o que importa', icon: 'database', color: colors.neon },
];

export const sectorById = (id) => SECTORS.find((s) => s.id === id);

export const QUESTIONS = {
  phishing: [
    {
      q: 'O que é phishing?',
      correct: 'Um ataque que te engana para revelares dados ou clicares num link',
      wrong: ['Um tipo de antivírus', 'Uma falha no Wi-Fi de casa', 'Um programa para limpar o telemóvel'],
      explain: 'Phishing é engenharia social: o atacante faz-se passar por alguém de confiança (banco, CTT, escola) para te levar a agir sem pensar.',
    },
    {
      q: 'Recebes um SMS dos «CTT» a pedir 1,99 € para libertar uma encomenda. O que fazes?',
      correct: 'Ignoro o link e confirmo no site oficial, escrito por mim',
      wrong: ['Pago logo, é pouco dinheiro', 'Respondo ao SMS a perguntar se é verdade', 'Reencaminho aos amigos para confirmarem'],
      explain: 'Valores pequenos servem para baixar a guarda. O objetivo é roubar os dados do cartão, não os 1,99 €.',
    },
    {
      q: 'Qual destes é um sinal clássico de phishing?',
      correct: 'Urgência: «a tua conta será bloqueada em 24 horas»',
      wrong: ['O email tem o teu nome', 'A mensagem chega de dia', 'O email tem um logótipo'],
      explain: 'A pressa é a arma preferida: quem tem medo de perder a conta clica antes de verificar.',
    },
    {
      q: 'O link diz «banco.pt» mas, ao passar o dedo por cima, aparece «banco-pt.seguranca-login.com». É seguro?',
      correct: 'Não: o domínio verdadeiro é «seguranca-login.com»',
      wrong: ['Sim, tem «banco» no nome', 'Sim, se tiver o cadeado', 'Depende da hora a que chegou'],
      explain: 'O que conta é o domínio mesmo antes da primeira «/». Tudo o que vem antes dele pode ser inventado.',
    },
    {
      q: 'Um site tem o cadeado 🔒 na barra de endereço. Isso garante que é legítimo?',
      correct: 'Não, só garante que a ligação é cifrada',
      wrong: ['Sim, sites falsos não têm cadeado', 'Sim, o cadeado é dado pela polícia', 'Só se o cadeado for verde'],
      explain: 'Qualquer pessoa obtém um certificado grátis. Hoje a maioria dos sites de phishing também tem cadeado.',
    },
    {
      q: 'Um «amigo» manda-te mensagem: «Perdi o telemóvel, este é o meu número novo, preciso de 50 € por MB WAY». O que fazes?',
      correct: 'Ligo para o número antigo do amigo para confirmar',
      wrong: ['Envio, é um amigo', 'Peço uma foto como prova', 'Envio metade para ver se é verdade'],
      explain: 'É o «golpe do filho/amigo». Confirma sempre por outro canal que já conhecias.',
    },
    {
      q: 'Clicaste num link suspeito e escreveste a palavra-passe. Qual é o primeiro passo?',
      correct: 'Mudar já a palavra-passe e ativar a verificação em dois passos',
      wrong: ['Apagar o email e esquecer', 'Desligar o telemóvel', 'Esperar para ver se acontece algo'],
      explain: 'Quanto mais rápido mudares, menos tempo o atacante tem. Muda também em todos os sites onde usavas a mesma.',
    },
    {
      q: 'O que é «smishing»?',
      correct: 'Phishing feito por SMS',
      wrong: ['Um vírus que apaga fotos', 'Uma rede social falsa', 'Um tipo de palavra-passe'],
      explain: 'SMS + phishing. Também há «vishing» (por chamada de voz) e «quishing» (por códigos QR).',
    },
  ],
  passwords: [
    {
      q: 'Qual destas palavras-passe é mais forte?',
      correct: 'cavalo-azul-bate-7-pizzas',
      wrong: ['P@ssw0rd123', 'joao2009', '12345678'],
      explain: 'Comprimento ganha a complexidade. Uma frase longa e aleatória é forte e fácil de lembrar.',
    },
    {
      q: 'Usar a mesma palavra-passe em vários sites é…',
      correct: 'Perigoso: se um site for atacado, todas as contas ficam expostas',
      wrong: ['Prático e seguro', 'Seguro, se for comprida', 'Recomendado pelos bancos'],
      explain: 'Os atacantes testam automaticamente as palavras-passe roubadas noutros sites («credential stuffing»).',
    },
    {
      q: 'Onde é melhor guardar as tuas palavras-passe?',
      correct: 'Num gestor de palavras-passe',
      wrong: ['Num papel colado ao ecrã', 'Nas notas do telemóvel', 'Num email enviado a mim próprio'],
      explain: 'Um gestor cifra tudo, cria palavras-passe únicas e só precisas de lembrar uma.',
    },
    {
      q: 'O que é a verificação em dois passos (2FA)?',
      correct: 'Pedir um segundo código, além da palavra-passe, para entrar',
      wrong: ['Escrever a palavra-passe duas vezes', 'Ter duas contas', 'Mudar a palavra-passe de 2 em 2 dias'],
      explain: 'Mesmo que roubem a palavra-passe, sem o segundo fator (app ou chave) não entram.',
    },
    {
      q: 'A escola pede a tua palavra-passe por email «para manutenção». O que fazes?',
      correct: 'Não envio: nenhum serviço sério pede a palavra-passe',
      wrong: ['Envio, é a escola', 'Envio uma parecida', 'Envio, mas mudo-a depois'],
      explain: 'Os administradores não precisam da tua palavra-passe. Quem a pede está a tentar roubá-la.',
    },
    {
      q: 'Qual é o pior tipo de palavra-passe?',
      correct: 'Dados pessoais: nome do cão, data de nascimento',
      wrong: ['Uma frase de 5 palavras', 'Uma gerada pelo gestor', 'Uma com 20 caracteres aleatórios'],
      explain: 'Esses dados estão nas redes sociais. São das primeiras coisas que um atacante experimenta.',
    },
    {
      q: 'Recebeste um aviso de que a tua palavra-passe apareceu numa fuga de dados. O que fazes?',
      correct: 'Mudo-a nesse site e em todos onde a usava',
      wrong: ['Ignoro, é spam', 'Apago a conta de email', 'Mudo só uma letra'],
      explain: 'Sites como «Have I Been Pwned» mostram fugas reais. Uma palavra-passe exposta deixou de ser secreta.',
    },
    {
      q: 'Qual é a melhor forma de usar a 2FA?',
      correct: 'Uma app autenticadora ou chave física',
      wrong: ['Um código enviado por email partilhado', 'Pedir a um amigo para guardar o código', 'Desligá-la para ser mais rápido'],
      explain: 'Apps autenticadoras e chaves físicas são mais difíceis de intercetar do que SMS.',
    },
  ],
  malware: [
    {
      q: 'O que é malware?',
      correct: 'Software criado para causar dano ou roubar dados',
      wrong: ['Um programa de segurança', 'Um tipo de rede', 'Uma atualização do sistema'],
      explain: '«Malicious software»: vírus, worms, trojans, ransomware e spyware são todos malware.',
    },
    {
      q: 'O que faz um ransomware?',
      correct: 'Cifra os teus ficheiros e pede um resgate para os devolver',
      wrong: ['Acelera o computador', 'Mostra publicidade inofensiva', 'Limpa a memória'],
      explain: 'A melhor defesa é ter backups. Pagar não garante que recuperas os ficheiros.',
    },
    {
      q: 'Encontras uma versão «crackada» de um jogo pago. Qual é o risco?',
      correct: 'Pode trazer malware escondido',
      wrong: ['Nenhum, é só um jogo', 'O jogo fica mais lento', 'Só funciona offline'],
      explain: 'Programas piratas são um dos meios favoritos para espalhar trojans e roubar contas.',
    },
    {
      q: 'O que é um spyware?',
      correct: 'Um programa que te espia sem saberes',
      wrong: ['Um antivírus', 'Um jogo de espiões', 'Uma ferramenta de backup'],
      explain: 'Pode registar o que escreves, a localização ou as mensagens. Desconfia de apps que pedem permissões a mais.',
    },
    {
      q: 'Uma app de lanterna pede acesso aos contactos, microfone e SMS. O que fazes?',
      correct: 'Recuso e desinstalo: não precisa disso',
      wrong: ['Aceito tudo para funcionar', 'Aceito só o microfone', 'Reinicio o telemóvel'],
      explain: 'As permissões devem fazer sentido para a função da app. Uma lanterna só precisa do flash.',
    },
    {
      q: 'Porque é importante instalar as atualizações?',
      correct: 'Corrigem falhas de segurança conhecidas',
      wrong: ['Só mudam o aspeto', 'Gastam bateria de propósito', 'Não servem para nada'],
      explain: 'Muitos ataques usam falhas que já foram corrigidas, em quem não atualizou.',
    },
    {
      q: 'Encontras uma pen USB no chão da escola. O que fazes?',
      correct: 'Entrego-a sem a ligar ao computador',
      wrong: ['Ligo-a para ver de quem é', 'Formato-a e fico com ela', 'Ligo-a no computador da escola'],
      explain: 'Pens «perdidas» são uma técnica real para infetar computadores. Basta ligá-la.',
    },
    {
      q: 'O que é um trojan (cavalo de Troia)?',
      correct: 'Malware disfarçado de programa útil',
      wrong: ['Um vírus que só ataca jogos', 'Um tipo de firewall', 'Um cabo de rede antigo'],
      explain: 'Tal como na lenda: parece um presente, mas traz o atacante lá dentro.',
    },
  ],
  networks: [
    {
      q: 'Estás num café com Wi-Fi público e aberto. O que deves evitar?',
      correct: 'Entrar no banco ou fazer compras',
      wrong: ['Ver as notícias', 'Ler um artigo da Wikipédia', 'Ver a meteorologia'],
      explain: 'Numa rede aberta, alguém pode estar a ver o tráfego ou ter criado uma rede falsa com o mesmo nome.',
    },
    {
      q: 'O que é uma VPN?',
      correct: 'Um túnel cifrado entre o teu dispositivo e a internet',
      wrong: ['Um antivírus', 'Uma rede social', 'Um cabo mais rápido'],
      explain: 'Uma VPN protege o tráfego em redes que não controlas, como Wi-Fi público.',
    },
    {
      q: 'Qual é a cifra mais segura para o Wi-Fi de casa?',
      correct: 'WPA3 (ou WPA2, se não houver)',
      wrong: ['WEP', 'Rede aberta, sem palavra-passe', 'Esconder o nome da rede chega'],
      explain: 'O WEP quebra-se em minutos. Esconder o nome da rede não protege nada.',
    },
    {
      q: 'O que deves mudar logo num router novo?',
      correct: 'A palavra-passe de administrador que vem de fábrica',
      wrong: ['A cor das luzes', 'Nada, já vem seguro', 'O cabo de alimentação'],
      explain: 'As palavras-passe de fábrica estão publicadas na internet. Qualquer um as encontra.',
    },
    {
      q: 'O que faz uma firewall?',
      correct: 'Controla o que entra e sai da rede',
      wrong: ['Arrefece o computador', 'Apaga vírus já instalados', 'Aumenta a velocidade da internet'],
      explain: 'É o porteiro da rede: deixa passar o tráfego permitido e bloqueia o resto.',
    },
    {
      q: 'Aparecem duas redes: «Aeroporto_Free» e «Aeroporto_Free_5G». Qual escolhes?',
      correct: 'Pergunto ao balcão qual é a oficial',
      wrong: ['A que tem melhor sinal', 'A que tem «5G», é mais rápida', 'Ligo-me às duas'],
      explain: 'Redes falsas («evil twin») imitam nomes reais. Confirma sempre com o local.',
    },
    {
      q: 'Porque deves desligar o Bluetooth quando não o usas?',
      correct: 'Reduz a superfície de ataque e poupa bateria',
      wrong: ['Faz o telemóvel aquecer', 'É proibido por lei', 'Não faz diferença'],
      explain: 'Já houve falhas graves no Bluetooth. O que está desligado não pode ser atacado.',
    },
    {
      q: 'O que significa «https» no início de um endereço?',
      correct: 'A ligação ao site é cifrada',
      wrong: ['O site é do governo', 'O site é grátis', 'O site não tem vírus'],
      explain: 'O «s» é de seguro: ninguém no meio consegue ler o que envias. Mas não diz se o site é honesto.',
    },
  ],
  backup: [
    {
      q: 'O que é um backup?',
      correct: 'Uma cópia de segurança dos teus dados',
      wrong: ['Um antivírus', 'Limpar o disco', 'Apagar ficheiros antigos'],
      explain: 'Se o dispositivo se perder, avariar ou for atacado, o backup devolve-te tudo.',
    },
    {
      q: 'O que diz a regra 3-2-1?',
      correct: '3 cópias, em 2 suportes diferentes, 1 fora de casa',
      wrong: ['3 palavras-passe, 2 contas, 1 email', 'Fazer backup de 3 em 3 dias', '3 antivírus ao mesmo tempo'],
      explain: 'Assim, nem um incêndio nem um ransomware levam todas as cópias de uma vez.',
    },
    {
      q: 'De quanto em quanto tempo deves fazer backup?',
      correct: 'Regularmente, de forma automática',
      wrong: ['Só quando o computador fica lento', 'Uma vez na vida', 'Nunca, a nuvem faz sozinha'],
      explain: 'O melhor backup é o que acontece sem teres de te lembrar.',
    },
    {
      q: 'Porque é que o backup protege contra ransomware?',
      correct: 'Podes recuperar os ficheiros sem pagar o resgate',
      wrong: ['Impede o vírus de entrar', 'Avisa a polícia', 'Torna o computador invisível'],
      explain: 'Desde que a cópia não esteja sempre ligada ao computador, o ransomware não lhe chega.',
    },
    {
      q: 'Fizeste um backup. Como sabes que funciona?',
      correct: 'Experimento recuperar um ficheiro de vez em quando',
      wrong: ['Não é preciso confirmar', 'Vejo se a pen é cara', 'Pelo tamanho da pasta'],
      explain: 'Um backup que nunca foi testado pode estar vazio ou corrompido no dia em que precisas.',
    },
    {
      q: 'Qual é o maior risco de ter o backup só numa pen sempre ligada ao PC?',
      correct: 'Um ransomware cifra também a pen',
      wrong: ['A pen gasta muita eletricidade', 'O PC fica mais lento', 'Nenhum risco'],
      explain: 'Desliga o disco de backup quando não o estás a usar, ou usa um serviço com histórico de versões.',
    },
    {
      q: 'O que deves incluir no backup do telemóvel?',
      correct: 'Fotos, contactos e conversas importantes',
      wrong: ['Só as apps', 'Só o papel de parede', 'Nada, o telemóvel não avaria'],
      explain: 'As apps reinstalam-se. As fotos e memórias não.',
    },
    {
      q: 'Guardar o backup na nuvem é seguro se…',
      correct: 'A conta tiver palavra-passe forte e 2FA',
      wrong: ['O serviço for grátis', 'Partilhar a pasta com todos', 'Usar o mesmo login que noutros sites'],
      explain: 'A nuvem é tão segura como a conta que a protege.',
    },
  ],
};

/* Firewall: cada pacote traz um hábito. Os seguros deixam-se passar,
   os perigosos bloqueiam-se. `why` aparece quando o jogador erra. */
export const PACKETS = [
  { text: 'Usar a verificação em dois passos', safe: true, why: 'Protege a conta mesmo que a palavra-passe seja roubada.' },
  { text: 'A mesma palavra-passe em todo o lado', safe: false, why: 'Basta um site ser atacado para todas as contas caírem.' },
  { text: 'Clicar no link do SMS «CTT: taxa de 1,99 €»', safe: false, why: 'É um esquema conhecido para roubar dados do cartão.' },
  { text: 'Atualizar o sistema quando sai uma versão', safe: true, why: 'As atualizações fecham falhas de segurança.' },
  { text: 'Instalar um jogo pago «crackado»', safe: false, why: 'Programas piratas trazem malware com frequência.' },
  { text: 'Usar um gestor de palavras-passe', safe: true, why: 'Cria e guarda palavras-passe únicas por ti.' },
  { text: 'Partilhar a palavra-passe com o melhor amigo', safe: false, why: 'Uma palavra-passe partilhada deixa de ser secreta.' },
  { text: 'Fazer backup automático das fotos', safe: true, why: 'Se perderes o telemóvel, as memórias ficam.' },
  { text: 'Entrar no banco no Wi-Fi aberto do café', safe: false, why: 'Redes abertas podem estar a ser espiadas.' },
  { text: 'Confirmar um pedido de dinheiro por chamada', safe: true, why: 'Outro canal desmonta o golpe do «amigo com número novo».' },
  { text: 'Ligar uma pen encontrada no chão', safe: false, why: 'Pens «perdidas» são usadas para infetar computadores.' },
  { text: 'Mudar a palavra-passe de fábrica do router', safe: true, why: 'As de fábrica estão publicadas na internet.' },
  { text: 'Aceitar todas as permissões de uma app', safe: false, why: 'Apps com permissões a mais podem espiar-te.' },
  { text: 'Usar uma VPN em Wi-Fi público', safe: true, why: 'Cifra o tráfego numa rede que não controlas.' },
  { text: 'Usar a data de nascimento como palavra-passe', safe: false, why: 'É dos primeiros palpites de um atacante.' },
  { text: 'Bloquear o ecrã com PIN ou biometria', safe: true, why: 'Quem pega no telemóvel não entra logo em tudo.' },
  { text: 'Responder a um email a pedir a palavra-passe', safe: false, why: 'Nenhum serviço sério pede a palavra-passe.' },
  { text: 'Verificar o domínio antes de clicar num link', safe: true, why: 'O domínio real revela os sites falsos.' },
  { text: 'Desligar o antivírus para o jogo correr melhor', safe: false, why: 'Ficas sem defesa precisamente quando corres riscos.' },
  { text: 'Testar se o backup recupera ficheiros', safe: true, why: 'Um backup nunca testado pode falhar quando mais precisas.' },
  { text: 'Deixar o disco de backup sempre ligado ao PC', safe: false, why: 'Um ransomware cifra também o disco ligado.' },
  { text: 'Usar WPA3 no Wi-Fi de casa', safe: true, why: 'É a cifra mais forte para redes sem fios.' },
  { text: 'Ler um código QR colado num parquímetro sem verificar', safe: false, why: 'Há QR falsos colados por cima dos verdadeiros («quishing»).' },
  { text: 'Terminar sessão em computadores partilhados', safe: true, why: 'O próximo utilizador não fica com a tua conta aberta.' },
  { text: 'Publicar o bilhete do concerto com o código visível', safe: false, why: 'Qualquer pessoa pode copiar o código e entrar no teu lugar.' },
  { text: 'Desligar o Bluetooth quando não o uso', safe: true, why: 'Menos portas abertas, menos ataques possíveis.' },
];

/* Caça ao Phishing: mensagens reais (inventadas, mas baseadas em casos
   conhecidos). `flags` são os sinais que se mostram no fim de cada uma. */
export const MESSAGES = [
  {
    kind: 'sms', from: 'CTT-Info', phishing: true,
    body: 'A sua encomenda está retida por falta de pagamento de taxas (1,99 €). Regularize em: ctt-pt-entregas.com/pagar',
    flags: ['Domínio falso: o oficial é ctt.pt', 'Valor pequeno para baixar a guarda', 'Pressão para pagar já'],
  },
  {
    kind: 'email', from: 'Netflix <no-reply@netflix.com>', subject: 'O teu novo dispositivo', phishing: false,
    body: 'Iniciaste sessão num novo dispositivo: Smart TV, Lisboa. Se não foste tu, abre a app Netflix e muda a palavra-passe nas definições.',
    flags: ['Remetente do domínio oficial', 'Não tem link para clicar', 'Manda-te usar a app, não um site estranho'],
  },
  {
    kind: 'email', from: 'Apoio Banco <seguranca@banco-verificacao.net>', subject: '⚠️ Conta suspensa! Ação imediata', phishing: true,
    body: 'Detetámos atividade suspeita. A sua conta será bloqueada em 24 horas. Confirme os seus dados e o código do cartão matriz no link abaixo.',
    flags: ['Domínio que não é do banco', 'Urgência e ameaça de bloqueio', 'Pede códigos do cartão: os bancos nunca pedem'],
  },
  {
    kind: 'sms', from: '+351 912 ••• 044', phishing: true,
    body: 'Olá mãe, caiu-me o telemóvel na sanita 😩 este é o meu número novo. Preciso de pagar uma coisa urgente, mandas-me 80€ por MB WAY?',
    flags: ['Número desconhecido a dizer que é família', 'Pede dinheiro com urgência', 'Confirma sempre ligando para o número antigo'],
  },
  {
    kind: 'email', from: 'Escola Secundária <secretaria@es-exemplo.edu.pt>', subject: 'Calendário de testes do 2.º período', phishing: false,
    body: 'Caros alunos, o calendário de testes já está disponível na plataforma da escola, na área de cada turma. Bom estudo!',
    flags: ['Remetente institucional conhecido', 'Não pede dados nem dinheiro', 'Manda-te para a plataforma que já usas'],
  },
  {
    kind: 'email', from: 'Instagram <security@lnstagram-help.com>', subject: 'Violação de direitos de autor', phishing: true,
    body: 'A tua conta vai ser apagada por violar direitos de autor. Se achas que é um erro, preenche o formulário de recurso com o teu utilizador e palavra-passe.',
    flags: ['«lnstagram» com L minúsculo em vez de i', 'Ameaça de apagar a conta', 'Pede a palavra-passe num formulário'],
  },
  {
    kind: 'sms', from: 'Steam', phishing: true,
    body: 'Parabéns! Ganhaste uma skin rara no sorteio. Entra com a tua conta Steam em steamcommunlty.gift para a receberes.',
    flags: ['«communlty» com L em vez de i', 'Prémio de um sorteio onde não entraste', 'Pede login fora do site oficial'],
  },
  {
    kind: 'email', from: 'Google <no-reply@accounts.google.com>', subject: 'Alerta de segurança', phishing: false,
    body: 'A verificação em dois passos foi ativada na tua conta. Se foste tu, não precisas de fazer nada. Podes rever a atividade em myaccount.google.com.',
    flags: ['Domínio oficial da Google', 'Informa, não pede dados', 'Endereço que podes escrever tu mesmo'],
  },
  {
    kind: 'sms', from: 'AT-Financas', phishing: true,
    body: 'Tem um reembolso de IRS de 287,40 € pendente. Para receber, atualize o IBAN em: at-reembolso.pt.info',
    flags: ['A AT não envia links por SMS', 'Domínio estranho: termina em .info', 'Dinheiro «grátis» para te apanhar'],
  },
  {
    kind: 'email', from: 'Microsoft 365 <admin@m365-mail-alerts.com>', subject: 'A sua caixa de correio está cheia', phishing: true,
    body: 'A sua caixa ultrapassou o limite. As mensagens novas serão rejeitadas. Clique aqui e inicie sessão para aumentar o espaço gratuitamente.',
    flags: ['Domínio que não é da Microsoft', 'Ameaça de perder emails', 'Pede para iniciares sessão num link'],
  },
];

/** Baralha uma cópia (Fisher–Yates). */
export function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Perguntas de um setor, baralhadas, com as opções também baralhadas. */
export function buildQuiz(sectorId, count = 6) {
  return shuffle(QUESTIONS[sectorId]).slice(0, count).map((item) => {
    const options = shuffle([item.correct, ...item.wrong]);
    return { ...item, options, answer: options.indexOf(item.correct) };
  });
}
