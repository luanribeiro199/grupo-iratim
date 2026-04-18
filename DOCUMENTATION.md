# Documentação do Projeto - Grupo Iratim

Este documento serve como guia para a manutenção e personalização do site do Grupo Iratim. O site foi construído utilizando **React**, **TypeScript**, **Tailwind CSS** e **Framer Motion** para animações de alta performance.

## 📁 Estrutura do Código Principal

O arquivo principal é o `src/App.tsx`. Ele contém toda a lógica de navegação, roteamento interno (âncoras), estados e as seções visuais do site.

### 🖼️ Onde trocar as Imagens

As imagens estão espalhadas pelo código em tags `<img>`. Para facilitar, aqui estão as localizações chave:

1.  **Imagens dos Produtos (Linhas 33-54):**
    *   Procure pela constante `products`. Cada objeto possui uma propriedade `image`.
    *   Substitua as URLs da `picsum.photos` pelas URLs das suas imagens reais.

2.  **Banner Principal / Hero (Linha 390):**
    *   Localizado na seção com `id="inicio"`.
    *   Procure pela tag `<img>` dentro do `motion.div` com `y: heroY`.

3.  **Equipe / Valorização Humana (Linha 718):**
    *   Localizado no bloco de "Quem Somos".
    *   Substitua o `src` da imagem que representa a equipe.

4.  **Seção Florestal / Manejo (Linhas 772 e 803):**
    *   Existem duas imagens grandes nesta seção que mostram o processo de manejo e o impacto social.

5.  **Mapa / Localização (Linha 880):**
    *   Imagem de fundo que representa a sede administrativa.

---

### 🎥 Como adicionar o Vídeo da Logo (Intro)

Atualmente, o site usa uma animação de texto no carregamento (`isLoading`). Para trocar por um vídeo de logo animado:

1.  Vá até a linha **220** (dentro do `AnimatePresence` do `isLoading`).
2.  Substitua o conteúdo do `motion.div` de carregamento pelo código abaixo:

```tsx
// Exemplo de como inserir o vídeo na intro
<motion.div ... className="fixed inset-0 z-[10000] flex items-center justify-center bg-white">
  <video 
    autoPlay 
    muted 
    playsInline 
    onEnded={() => setIsLoading(false)} // Opcional: termina o loading quando o vídeo acaba
    className="w-full h-full object-contain max-w-2xl"
  >
    <source src="URL_DO_SEU_VIDEO.mp4" type="video/mp4" />
  </video>
</motion.div>
```

*Nota: Se você usar `onEnded`, remova o `setTimeout` que está no `useEffect` da linha 72.*

---

### 🛠️ Onde trocar os Logos

1.  **Navbar (Cabeçalho - Linha 275):**
    *   Atualmente está como texto: `GRUPO IRATIM`.
    *   Para colocar um logo em imagem, troque o `<span>` por uma tag `<img>`.

2.  **Loader / Intro atual (Linha 237):**
    *   Texto central que aparece enquanto a página carrega.

3.  **Footer (Rodapé - Linha 917):**
    *   Texto grande no início do rodapé.

---

### 📜 Seções Adicionais

*   **Linha do Tempo (Timeline):** Os dados estão na linha **616**. Você pode adicionar ou remover anos e eventos facilmente no array.
*   **Contatos:** As constantes de WhatsApp e Redes Sociais estão no topo do arquivo (linhas **28-31**).
*   **Horários:** Estão definidos diretamente no Footer (linha **985**).

---

### 🚀 Dicas de Performance
*   Ao trocar os vídeos, tente usar o formato `.webm` junto com `.mp4` para melhor performance em navegadores modernos.
*   Certifique-se de que as imagens novas não sejam muito pesadas (tente manter abaixo de 300kb para imagens de produtos e 1mb para o banner principal).
