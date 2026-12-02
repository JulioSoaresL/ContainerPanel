# Container Panel

[![Release](https://img.shields.io/github/v/release/JulioSoaresL/ContainerPanel)](https://github.com/JulioSoaresL/ContainerPanel/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Platforms](https://img.shields.io/badge/platform-Linux%20%7C%20macOS-lightgrey)

Painel local para gerenciar **todos** os containers Docker da máquina: de qualquer
`docker compose`, de qualquer pasta, ou containers avulsos (`docker run`).

![Container Panel](docs/screenshot.png)

## Sumário

- [Funcionalidades](#funcionalidades)
- [Instalação](#instalação)
- [Uso](#uso)
- [Segurança](#segurança)
- [Desenvolvimento](#desenvolvimento)
- [Publicando uma release](#publicando-uma-release)
- [Licença](#licença)

## Funcionalidades

- Lista tudo o que o Docker conhece, agrupado por projeto compose (+ "Avulsos")
- Detecta projetos compose na sua pasta pessoal, mesmo os que ainda não foram iniciados
- **Subir / Parar / Derrubar / Reiniciar** um projeto inteiro
- **Iniciar / Parar / Reiniciar** um container
- **Terminal** (bash, ou sh se não houver bash) em qualquer container rodando, em abas
- Portas publicadas viram links `localhost:PORTA`
- Projetos montados em cada container rodando, com o link pelo nginx (ou a porta do
  container) e um **Terminal** que já abre na pasta do projeto

## Instalação

### Linux (Flatpak)

Baixe o [**ContainerPanel-x86_64.flatpak**](https://github.com/JulioSoaresL/ContainerPanel/releases/latest/download/ContainerPanel-x86_64.flatpak)
da última release e instale:

```bash
flatpak install --user ContainerPanel-x86_64.flatpak
flatpak run io.github.JulioSoaresL.ContainerPanel
```

O runtime necessário é baixado do Flathub durante a instalação. É preciso ter o Docker instalado e
o seu usuário com acesso a ele (grupo `docker` ou Docker rootless).

#### Atualizar

Como o app é instalado a partir de um arquivo, o `flatpak update` não encontra versões novas.
Baixe o arquivo da release nova e reinstale:

```bash
flatpak install --user --reinstall ContainerPanel-x86_64.flatpak
```

Os projetos salvos são mantidos.

#### Desinstalar

```bash
flatpak uninstall --user io.github.JulioSoaresL.ContainerPanel
```

### macOS

Baixe o `.dmg` da [última release](https://github.com/JulioSoaresL/ContainerPanel/releases/latest):
`arm64` para Apple Silicon (M1/M2/...) e `x64` para Intel. Abra o `.dmg` e arraste o
**Container Panel** para Aplicativos. Também há um `.zip` com o app, se preferir.

O app não é assinado pela Apple, então na primeira vez o macOS bloqueia a abertura. Libere com:

```bash
xattr -cr "/Applications/Container Panel.app"
```

ou clique com o botão direito no app e escolha **Abrir**. É preciso ter Docker Desktop, Colima ou
OrbStack rodando.

### A partir do código (no navegador)

Requer Node.js 18+ e acesso ao Docker.

```bash
git clone https://github.com/JulioSoaresL/ContainerPanel.git
cd ContainerPanel
./start.sh                  # instala as dependências na 1ª vez, sobe e abre o navegador
PANEL_PORT=8000 ./start.sh  # usa outra porta (padrão: 7777)
```

O navegador abre no link da sessão, que também aparece no terminal.

## Uso

- Cada projeto compose aparece como um grupo, com os containers dentro dele. Os containers sem
  projeto ficam em **Avulsos**.
- Os botões do grupo agem no projeto inteiro. Os botões de cada linha agem só naquele container.
- Um projeto derrubado continua na lista e pode ser subido de novo. O botão ✕ o remove da lista.
- **Terminal** abre um shell no container numa aba nova do próprio painel.

## Segurança

O painel dá acesso a um shell em qualquer container, então foi feito para uso **local**: só aceita
conexões da própria máquina e cada sessão é protegida. Não exponha a porta do painel na rede
nem a redirecione para fora da máquina.

## Desenvolvimento

Requisitos: Node.js 18+ e Docker.

```bash
npm install
```

| Comando             | O que faz                                                  |
| ------------------- | ---------------------------------------------------------- |
| `npm start`         | Sobe só o servidor do painel                               |
| `npm run app`       | Roda o app desktop (Electron) em modo dev                  |
| `npm run build:dir` | Gera o app Linux em `dist/linux-unpacked/`                 |
| `npm run build:mac` | Gera `.dmg` e `.zip` para macOS (x64 e arm64; requer macOS) |

No Ubuntu 24.04+, o Electron em modo dev pode precisar de `npm run app -- --no-sandbox`.

### Estrutura

```
server.js            servidor do painel (API + WebSocket do terminal)
public/              interface web
electron/            app desktop, que sobe o servidor e abre numa janela
flatpak/             manifest, metainfo e .desktop do Flatpak
.github/workflows/   build e publicação das releases
```

Para gerar o Flatpak localmente e atualizar as dependências do build, veja
[flatpak/README.md](flatpak/README.md).

## Publicando uma release

O workflow [`.github/workflows/release.yml`](.github/workflows/release.yml) gera o Flatpak (x86_64)
e os pacotes de macOS (arm64 e x64) e os anexa numa GitHub Release quando uma tag `v*` é enviada.

1. Atualize a `version` no `package.json` e rode `npm install` para sincronizar o
   `package-lock.json`.
2. Adicione uma `<release>` em
   [`flatpak/io.github.JulioSoaresL.ContainerPanel.metainfo.xml`](flatpak/io.github.JulioSoaresL.ContainerPanel.metainfo.xml).
3. Se as dependências mudaram, regenere o `flatpak/generated-sources.json` (veja
   [flatpak/README.md](flatpak/README.md#atualizar-dependências)).
4. Faça o commit, crie a tag e envie:

   ```bash
   git tag vX.Y.Z
   git push origin main vX.Y.Z
   ```

Também dá para rodar manualmente em **Actions → Release → Run workflow**. Nesse caso os arquivos
ficam só como artifacts da execução, sem criar uma Release.

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE).
