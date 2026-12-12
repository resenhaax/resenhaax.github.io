# Resenha — site + app Android + app Windows

Tudo no GitHub, sem Netlify e sem chaves:

- `docs/`    landing page (index.html). GitHub Pages publica em https://resenhaax.github.io/
- `docs/app/` o app web (index.html + assets.zip), em .../app/
- `app/`     app Android (APK)
- `desktop/` app de Windows (Tauri: ~5 MB, bandeja do sistema, roda em segundo plano)

Downloads (gerados sozinhos a cada commit):
- APK:       https://github.com/resenhaax/resenhaax.github.io/releases/latest/download/Resenha.apk
- Instalador Windows: .../releases/latest/download/Resenha-Setup.exe
- Windows sem instalar: .../releases/latest/download/Resenha-PC.exe

Settings → Pages → Branch main, pasta /docs.
Settings → Actions → General → Workflow permissions → Read and write.

## Como atualizar tudo no GitHub de uma vez

1. Extraia o zip **dentro da pasta clonada do repositório**, substituindo os arquivos.
2. Windows: dê dois cliques em `ATUALIZAR.bat`. Linux/Mac/Termux: `./atualizar.sh`.
   (Ele apaga arquivos antigos, faz `git add -A`, commit, pull e push.)
3. Abra **Actions** no GitHub e espere o build ficar verde. Depois disso os links de download e as atualizações automáticas já valem.

Sem git instalado: no GitHub, **Add file → Upload files**, arraste o conteúdo da pasta (em lotes de até 100 arquivos) e faça o commit. Depois apague no site as sobras antigas (lista em "Limpeza" abaixo).

## Atualizações e notificações

- **Web / PC**: o app confere a versão a cada 60 s (lendo só ~3 KB) e reinicia sozinho já na versão nova.
- **Celular (APK)**, duas camadas, as duas automáticas:
  1. **App web**: o APK baixa `index.html` + `assets.zip` do site para a memória interna e passa a usar essa cópia. Pronto o download, o app reinicia sozinho (se você não está em call nem digitando) ou mostra "Atualização baixada". Na próxima abertura já está tudo trocado. Não precisa instalar nada.
  2. **APK novo** (parte nativa): quando o GitHub tem um build maior que o instalado, o app baixa o APK direto para o instalador do Android. Na primeira vez o Android pede para permitir "instalar apps desta fonte" e confirmar; depois, no Android 12+, atualiza sem perguntar.
     Configurações → Aplicativo → **Atualizar agora** força as duas verificações.
- **Obrigatório para o APK atualizar por cima**: assinar sempre com a mesma chave. Sem isso cada build sai com chave diferente e o Android recusa (aparece a notificação "Não consegui atualizar sozinho"). Crie a chave uma vez e salve nos Secrets do repositório (Settings → Secrets and variables → Actions):
  `keytool -genkeypair -keystore resenha.jks -alias resenha -keyalg RSA -keysize 2048 -validity 10000`
  `base64 -w0 resenha.jks` → Secret `KEYSTORE_B64`; a senha → Secret `KEYSTORE_PASSWORD`. Guarde o `resenha.jks` (nunca suba no repositório). Quem já instalou com chave temporária precisa desinstalar e instalar uma última vez.
- **Notificações**: mensagens e chamadas em segundo plano viram notificações (APK e Windows).

## Se der 404 no GitHub

1. Settings → Pages → Branch `main`, pasta `/docs` (site e app web).
2. O nome do repositório precisa bater com `REPO` em `docs/index.html` e `Atualizador.java` (hoje: `resenhaax/resenhaax.github.io`).
3. O repositório precisa ser público (privado = 404 para quem não está logado).
4. Actions → o build precisa terminar verde: só então existe o release `latest` com os arquivos.

## Logos

`branding/resenha/`: só os originais da logo (`icon-1024.png` e `glyph-branco.svg`). Os ícones usados de verdade já estão em `app/src/main/res/` e `desktop/src-tauri/icons/`.

## Correções (v8)

- **Celular/APK nunca procuram o MineHost**: o aviso "Não achei o MineHost neste PC" só pode aparecer na guia host (`?prox=`) do PC; o detector de pareamento ficou silencioso e não roda em celular.
- **Entra e sai**: o aviso "@fulano entrou/saiu" agora é por @ (reconexão gera peer novo) e só diz "saiu" depois de 25 s sem a pessoa; o cliente só desiste do host após 45 s sem sinal (antes 16 s) e ganha tempo ao voltar do segundo plano; batimento do host a cada 3 s.
- **Sons**: cada som é pré-carregado uma vez e reaproveitado (até 3 cópias se tocar em cima de si mesmo); toque de chamada e "chamar de novo" passaram a usar o mesmo elemento em vez de criar um novo.

## Correções (v9)

- **Botão do Minecraft escondido por padrão**: o atalho flutuante e o botão "Abrir Minecraft" da notificação só aparecem se você ligar em Configurações → Minecraft → Botão do Minecraft. Agora ele usa a logo do MineHost em vez do texto "MC". Segurar o botão continua escolhendo qual app abrir.
- **Tags no tempo certo**: o brilho e as partículas agora seguem a hora real (quadros de 100 ms), então tocam no instante exato e iguais em todas as tags e aparelhos, inclusive ao voltar do segundo plano. As imagens das tags são pré-carregadas e pintadas assim que aparecem na tela.
- **Seletor de tags**: tag liberada (ou tirada) com o seletor aberto atualiza o botão na hora; antes ela ficava travada até reabrir. Tags bloqueadas nunca podem ser escolhidas.
- **Proximidade só com servidor ligado**: o item "Proximidade" do menu lateral, o botão "Entrar" das mensagens de call por proximidade e a barra de call por proximidade agora somem enquanto nenhum servidor estiver ligado (antes só o ícone do topo e a lista de calls sumiam).
- **Compartilhar tela no celular (APK)**: o botão de tela da call agora funciona no Android. A captura é nativa (MediaProjection) a 24 quadros por segundo, JPEG com qualidade 70 e tamanho de 70% da tela. O Android pede permissão na primeira vez de cada compartilhamento. No navegador do celular não existe essa função (só no app).
- O arquivo `.github/workflows/apk.yml` **não mudou** nesta versão.


## v10

- **Atualização automática**: confere a cada 60 s (só ~3 KB) e ao voltar para o app. Se der, atualiza e reinicia sozinho com a tela "Atualizando…"; se você está em call/digitando, mostra o aviso "Atualizar agora". Também em Configurações → Aplicativo → Atualizar agora. Se um amigo já está em versão mais nova, o aviso aparece na hora.
- **Chave de segurança**: `node stamp.js` (ou o workflow `stamp.yml`, automático) grava no `index.html` uma chave aleatória nova + a assinatura SHA-256 do código. O app lê o próprio código, recalcula e manda na presença; quem tem versão antiga, chave diferente ou código alterado some da sala (não aparece, não entra na call, mensagens são ignoradas).
- **Splash** de 1,5 s com logo animada; **call no PC é página** (tocar em Geral/Servidor troca na hora, bolinha verde no menu); **volume** Mínimo/Médio/Máximo + limitador; **som ao ser marcado com @**; tela compartilhada em até 1080p/30 fps sem cortar; foto de perfil mais robusta.

## Correções (v12)

- **Câmera na call**: botão de câmera ao lado do de tela. No APK foi adicionada a permissão `CAMERA` e o WebView libera câmera e microfone (pede ao Android só o que faltar). A câmera funciona com o app aberto.
- **Ligar e conectar na hora**: o painel do MineHost checa a cada 1 s e abre o host na primeira checagem (antes: 3 s e 2 checagens). O host usa a cópia local do Resenha na hora e atualiza em segundo plano (baixa `index.html` e `assets.zip` ao mesmo tempo; se saiu versão nova, recarrega a janela escondida uma vez). O card do servidor sai 0,1 s depois do servidor ficar "on" (antes 1,5 s).

## Correções (v13)

- **Login real (Firebase)**, opcional: veja `FIREBASE.md` e `firebase/firestore.rules`. Sem configurar, nada muda.
- **Atualização sem perda**: grava tudo (aparelho e nuvem) antes de reiniciar; perfil antigo é migrado; vigia de inicialização limpa só o cache se o app não abrir 3 vezes.

## Correções (v14)

- **Carimbo antes do APK**: o `apk.yml` ganhou o job `stamp`, que carimba e grava o commit antes de montar o APK, o `.exe` e o release. Antes, o APK saía com carimbo velho depois de editar o `index.html` e sumia da lista dos amigos. O `stamp.yml` virou só manual.
- **Firebase já preenchido** no `docs/app/index.html` (projeto `app-servidor-25e6d`), versão do app 14 e novo carimbo.
- **FIREBASE.md** reescrito: explica o porquê de cada passo, cobre o console novo (Regras ficam em Firestore → Segurança) e traz tabela de erros.

## Correções (v15 e v16)

- **v15 — novo endereço**: o site passou a ser `https://resenhaax.github.io/` (app em `/app/`) e o repositório é `resenhaax/resenhaax.github.io`. O link antigo foi trocado em `docs/`, `Atualizador.java`, `main.rs` e no MineHost. Instale o APK e o `.exe` novos uma vez.
- **v16 — tela de login nova**: abas Entrar / Criar conta, campos com ícones, mostrar senha, força da senha, confirmação de senha, erros em destaque e seções explicativas (por que criar conta, o que tem no app, como começar, privacidade). A lógica de login não mudou.

## v19

- **Celular: atualização de verdade** (veja "Atualizações" acima). Antes o APK só abria o link do APK no navegador e nada era trocado.
- **Mesma conta em vários aparelhos**: o mesmo login (mesmo `uid`) em celular, PC e outras guias deixou de ser tratado como "@ já em uso". Antes o segundo aparelho era bloqueado ("já está conectado em outra guia ou aparelho") ou ganhava um @ novo com sufixo. Duas pessoas diferentes com o mesmo @ continuam barradas.
- **APK**: abrir `/app/` (com barra no fim) agora funciona; a cópia baixada do site é descartada quando o APK é atualizado.
- **Limpeza**: removidos `branding/ecoa`, `branding/minehost`, ícones duplicados de `branding/resenha` e os relatórios `RELATORIO-v18/v19.md`.

## Limpeza (apagar no GitHub, se ainda existirem)

`RELATORIO-v18.md`, `RELATORIO-v19.md`, `branding/ecoa/`, `branding/minehost/`, em `branding/resenha/` tudo menos `icon-1024.png` e `glyph-branco.svg`, `app/src/main/res/drawable/ic_bg.xml`, `docs/logo.svg`. O `ATUALIZAR.bat` / `atualizar.sh` já apagam isso sozinhos antes de enviar.
