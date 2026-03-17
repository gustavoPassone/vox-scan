# 📄 VoxScan — Scanner de Documentos & Corretor de Perspectiva

**Transforme fotos capturadas em ângulos em documentos escaneados perfeitamente, direto no seu navegador.**

VoxScan é uma aplicação web de alta performance construída com **React**, **TypeScript** e **OpenCV.js (WebAssembly)**. Ela permite que usuários corrijam a distorção de perspectiva de fotos de documentos, apliquem filtros de legibilidade e removam imperfeições, funcionando de forma 100% local e privada.

---

## 🚀 Funcionalidades Principais

- **💎 Correção de Perspectiva Inteligente**: Transformação homográfica para "aplanar" documentos fotografados de lado ou de cima.
- **🤖 Detecção Automática de Cantos**: Algoritmo de Canny e Aproximação Poligonal via OpenCV para sugerir o corte ideal.
- **🔎 Lupa de Alta Precisão**: Zoom dinâmico em tempo real para ajuste milimétrico dos cantos.
- **📁 Suporte Multi-Formato**: Processamento nativo de imagens (JPG, PNG) e documentos PDF.
- **⚡ Filtro Mágico (Otimização de Texto)**: Limpeza de fundo e aumento de contraste adaptativo para tornar o texto nítido.
- **🧹 Ferramenta de Limpeza**: Pincel de "Inpainting" para remover sombras, manchas e dobras do papel.
- **📦 Exportação Flexível**: Gere arquivos PNG de alta fidelidade ou PDFs prontos para impressão.
- **🌐 PWA & Offline**: Funciona sem internet após o primeiro carregamento, graças ao Service Worker.

---

## 🛠️ Stack Tecnológica

- **Core**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Processamento de Visão Computacional**: [OpenCV.js](https://docs.opencv.org/4.x/d5/d10/tutorial_js_root.html) (Wasm)
- **Manipulação de PDF**: [PDF.js](https://mozilla.github.io/pdf.js/) (Leitura) & [jsPDF](https://github.com/parallax/jsPDF) (Escrita)
- **Estilização**: [Tailwind CSS](https://tailwindcss.com/)
- **Iconografia**: [Lucide React](https://lucide.dev/)

---

## 📖 Fluxo de Utilização (Telas)

### 1. Tela de Início (Upload)
A porta de entrada minimalista. O usuário pode arrastar arquivos ou selecionar manualmente.
- **Segurança**: Um indicador visual confirma que as bibliotecas de processamento foram carregadas com sucesso.
- **Formatos**: Suporta seleção múltipla para processamento em lote.

### 2. Tela de Edição (Corte & Perspectiva)
Onde a "mágica" acontece.
- **Canvas Interativo**: Os cantos do documento são representados por âncoras ajustáveis.
- **Feedback Visual**: As linhas mudam de cor durante a interação, e uma lupa aparece no topo para garantir que você está selecionando exatamente o vértice do papel.
- **Rotação**: Botão de rotação rápida de 90° para corrigir a orientação da captura.

### 3. Tela de Pré-visualização (Lote)
Exclusiva para PDFs de várias páginas ou múltiplas imagens.
- **Organização**: Interface de "Grid" onde é possível ver quais páginas já foram processadas.
- **Status**: Itens concluídos recebem um selo de verificação (✔).

### 4. Tela de Resultado (Refinamento & Exportação)
A etapa final de qualidade.
- **Filtros Dinâmicos**: Escolha entre "Normal", "Mágico" (ideal para formulários), "P&B" (alto contraste) e "Nitidez".
- **Painel de Exportação**: Renomeie o arquivo e escolha o formato final (PNG para fotos, PDF para documentos oficiais).

---

## 🔒 Privacidade e Segurança

**Seus dados nunca saem do seu computador.**
Diferente de outros serviços de "PDF online", o VoxScan não possui backend. Todo o processamento de imagem é feito na CPU/GPU local através de WebAssembly. Isso garante:
1. **Privacidade Total**: Documentos sensíveis não são enviados para servidores externos.
2. **Velocidade**: Sem tempo de upload ou download para processamento.
3. **Economia de Dados**: Ideal para uso em redes móveis.

---

## 🏗️ Estrutura do Código

```bash
/
├── index.tsx          # Aplicação principal (React + State Management)
├── index.html         # Casca HTML com importação de bibliotecas externas
├── style/
│   └── style.css      # Design System baseado em Tailwind
├── metadata.json      # Configurações de permissões e metadados
└── sw.js              # Estratégia de Cache Offline (PWA)
```

## 📝 Como Executar Localmente

1. Certifique-se de ter um servidor local (ex: Live Server do VS Code ou `npx serve`).
2. Clone o projeto para uma pasta.
3. Abra o `index.html`.
4. **Nota**: Devido ao uso de WebWorkers e OpenCV, o app deve ser servido via protocolo `http/https` e não via `file://`.

---

## 🛠️ Manutenção e Roadmap

- [ ] Suporte a OCR (Reconhecimento de Texto) via Tesseract.js.
- [ ] Detecção de bordas em tempo real via câmera.
- [ ] Suporte a temas (Light/Dark mode) persistentes.

---

**Desenvolvido com foco em UX e Performance.** 🚀