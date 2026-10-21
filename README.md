# Guardião Digital — App (React Native + Expo)

Jogo sério de segurança digital para **iOS e Android com um só código**.
É a versão 2 da app Android em Kotlin (`../AndroidStudioProjects`), reescrita em
React Native com o Expo, com a mesma organização da MissaoApp (Vecta).

## Como correr

Precisas do [Node.js](https://nodejs.org) (já tens).

```bash
cd SegurancaDigitalApp
npm install        # só na primeira vez
npx expo start     # arranca o servidor de desenvolvimento
```

Depois:

- **Android:** instala a app **Expo Go** da Play Store e lê o QR code que aparece no terminal.
- **iPhone:** instala **Expo Go** da App Store e lê o QR code com a câmara (funciona sem Mac).
- **Browser:** carrega `w` no terminal (útil para ver depressa, mas o alvo é o telemóvel).

Sem Supabase configurado, as contas ficam no telemóvel e **o código de confirmação é sempre 123456**.
Em desenvolvimento há também **Entrar com a conta de demonstração** nas boas-vindas.
## O que tem a app

| Área | O que faz |
|---|---|
| **Missões** | 5 setores (Phishing, Palavras-passe, Malware, Redes seguras, Backup). Cada um é um quiz de 6 perguntas com 20 s cada, explicação depois de cada resposta e até 3 estrelas. Um setor abre com 1 estrela no anterior. |
| **Firewall** | A evolução do antigo "Defesa da Rede": pacotes com hábitos digitais caem para o núcleo; permitir os seguros, bloquear os perigosos. 3 vidas, combos até x4, cada vez mais rápido. |
| **Caça ao Phishing** | 8 emails/SMS realistas: legítimo ou burla? Depois de cada um, os sinais que o denunciavam. |
| **Roleta diária** | Sorteia um setor; esse quiz dá XP a dobrar uma vez por dia. |
| **Progressão** | XP, níveis e patentes (Recruta → Lenda), streak de dias seguidos, 9 conquistas. |
| **Conta** | Registo com código por email, entrar, recuperar a palavra-passe, mudar nome, terminar sessão. |

## Estrutura

```
App.js                    Raiz: fontes, sessão -> entrar/registo -> separadores e jogos
src/
  theme.js                Design system (cores néon, tipografia, espaçamentos, brilho)
  data/
    content.js            TODO o conteúdo: perguntas, pacotes da Firewall, mensagens de phishing
    progression.js        XP, níveis, estrelas, streak, conquistas (JS puro, com testes)
    ProgressContext.js    Progresso da conta (no telemóvel e, com Supabase, na nuvem)
    AuthContext.js        Sessão (useAuth())
    auth/                 Supabase Auth ou contas locais para desenvolver
    validation.js         Regras de nome, email e palavra-passe
  components/             Botões, cartões, ícones, anel de nível, barra de separadores...
  screens/                Entrar/registo, Início, Missões, Perfil
    games/                Quiz, Firewall, Caça ao Phishing, Roleta, Resultado
supabase/schema.sql       Tabela do progresso, com Row Level Security
tests/                    npm test
```

**Para mudar ou acrescentar perguntas, mexe só em `src/data/content.js`.** Os testes
confirmam que cada pergunta tem 4 opções diferentes e uma explicação.

## Contas na nuvem (Supabase)

1. Cria um projeto em [supabase.com](https://supabase.com) (o plano grátis chega).
2. Em **Authentication > Sign In / Providers > Email**, deixa o email ativo e liga **Confirm email**.
3. Em **Authentication > Emails**, nos modelos **Confirm signup** e **Reset password**,
   põe o código no texto, por exemplo: `O teu código é {{ .Token }}`.
4. Em **SQL Editor**, corre o ficheiro [`supabase/schema.sql`](supabase/schema.sql).
5. Copia `.env.example` para `.env` e preenche `EXPO_PUBLIC_SUPABASE_URL` e
   `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (em **Project Settings > API**).
6. Arranca com `npx expo start --clear`.

As palavras-passe ficam no Supabase Auth (com hash). A app nunca as guarda.
Cada pessoa só consegue ler e escrever o seu próprio progresso.

## Publicar nas lojas

Com uma conta Expo (grátis) e o EAS CLI (`npm i -g eas-cli`):

```bash
eas login
eas init                                  # liga o projeto à tua conta Expo
eas build --profile preview -p android    # APK para instalar e testar
eas build --profile production --platform all
eas submit --platform all
```

Para a Play Store precisas de uma conta Google Play Console; para a App Store, do Apple Developer Program.

## Testes

```bash
npm test
```

Testam a progressão (níveis, estrelas, streak, XP, conquistas, junção com a nuvem),
as contas locais (incluindo que a palavra-passe nunca fica em claro) e o conteúdo.
