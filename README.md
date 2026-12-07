# Officedente — site institucional

Site estático em HTML, CSS e JavaScript, sem dependências de execução ou servidor de aplicação. Publicação pelo Vercel a partir de `main`.

## Estrutura

- `index.html`: página inicial, navegação, clínica, especialidades, equipe, avaliações externas e contato.
- `tratamento.html`: modelo compartilhado das oito especialidades.
- `treatments.js`: catálogo dos tratamentos, textos aprovados, profissionais e etapas.
- `assets/css/home.css`: estilos da página inicial, mantendo a ordem da cascata existente.
- `assets/css/treatment.css`: estilos das especialidades e do aviso de privacidade.
- `assets/js/home.js`: menu, animações, carrossel e vídeo institucional.
- `assets/js/treatment.js`: renderização segura das informações por ID.
- `media/`: recursos locais utilizados pelo site.
- `privacidade.html`: aviso de navegação e serviços externos.
- `vercel.json`: cabeçalhos de proteção do navegador.
- `scripts/check.mjs`: verificação estrutural local, sem dependências. Execute `node scripts/check.mjs`.

## Manutenção

1. Alterar textos de especialidade em `treatments.js`; sincronizar o cartão HTML em `index.html` quando título ou resumo mudarem.
2. Preservar IDs dos tratamentos para não quebrar links; o ID antigo `clareamento` resolve a especialidade `estetica`.
3. Preferir WebP/AVIF para fotos e MP4 para vídeos, com tamanhos adequados. Evitar imagens em Base64. Usar texto alternativo e carregamento tardio fora da abertura.
4. Manter arquivos de dados separados dos scripts de interface. Inserir conteúdo de texto com `textContent`, não com HTML arbitrário.
5. Validar navegação móvel, teclado, contraste, links, reprodução do vídeo institucional e páginas das oito especialidades antes de liberar mudanças.

## Pendências de revisão ética e privacidade

- Confirmar razão social e inscrição CRO-RO da pessoa jurídica, nome e inscrição do responsável técnico e acrescentar a identificação em todas as páginas. Não preencher com suposições.
- Confirmar registros e qualificações dos profissionais, inclusive quais são responsáveis pelas especialidades atualmente sem profissional indicado.
- Revisar o aviso de privacidade com a clínica: identificação do controlador, canal de direitos, práticas reais de hospedagem/contato, prazos de retenção e eventuais fornecedores.
- Por precaução, a página pública não reproduz nomes ou depoimentos de pacientes. Mantém o link para o perfil original do Google, sem nota/contagem fixa.
- Vídeos de consulta/rotina clínica foram retirados da versão publicada até a clínica confirmar consentimentos e enquadramento ético. Antes de republicar, obter avaliação do responsável técnico e, em caso de dúvida, do CRO-RO. Revisar também o vídeo de ambientes e os links externos. As versões anteriores podem permanecer no histórico Git e em implantações antigas; ocultar conteúdo não equivale a eliminação definitiva de dados.
- Não divulgar imagens de procedimentos em curso ou antes/depois pela pessoa jurídica, nem prometer resultados; verificar as orientações oficiais vigentes.
- O retrato externo de uma profissional foi preservado para não sacrificar qualidade; fornecer uma versão local otimizada em próxima revisão.
- A revisão do código não constitui certificação jurídica, ética ou de acessibilidade.

## Fontes oficiais consultadas (07/12/2026)

- CRO-RO, Comunicação e Divulgação: https://cro-ro.org.br/noticias/cro-ro-orienta-comunicacao-e-divulgacao
- CRO-RO, Avaliação de publicidade: https://cro-ro.org.br/p/avaliacao-de-publicidade
- Código de Ética Odontológica (Res. CFO 118/2012, alterações posteriores): https://website.cfo.org.br/codigos/
- CFO, imagens e vídeos: https://website.cfo.org.br/redes-sociais-na-odontologia-fique-atento-as-normas-eticas-e-acerte-na-publicacao-dos-conteudos/
- LGPD: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm
