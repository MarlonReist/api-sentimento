# Classificador de Sentimento

Aplicação web desenvolvida com **HTML, CSS e JavaScript puro** para demonstrar o consumo de uma **API de inteligência artificial da Hugging Face** em um caso prático de **análise de sentimento**.

O sistema permite que o usuário digite um texto em **português**, traduza esse conteúdo para inglês e envie o resultado para um modelo de **text classification**, que retorna se o sentimento é **positivo** ou **negativo**, junto com o nível de confiança da resposta. A Hugging Face define *text classification* como a tarefa de atribuir um rótulo a um texto, incluindo casos de uso como análise de sentimento. :contentReference[oaicite:0]{index=0}

---

## Objetivo do projeto

Este projeto foi desenvolvido para a disciplina de **Inteligência Artificial, APIs e Computação Cognitiva**, com o objetivo de demonstrar, na prática, a integração de uma aplicação web com modelos de IA já treinados.

A proposta consiste em utilizar APIs externas para realizar tarefas de processamento de linguagem natural, especificamente **análise de sentimento**, sem a necessidade de treinar modelos localmente.

O sistema simula um cenário real de análise de opiniões de clientes, onde um texto é processado por modelos de inteligência artificial capazes de identificar automaticamente o sentimento predominante.
---

## Demonstração da ideia

Fluxo da aplicação:

1. O usuário digita um texto em português.
2. O sistema traduz o texto para inglês usando a API MyMemory.
3. O texto traduzido é enviado para a Hugging Face.
4. O modelo de IA processa o conteúdo.
5. A aplicação exibe:
   - sentimento detectado
   - porcentagem de confiança
   - barra visual de progresso
   - emoji representando o resultado

Esse fluxo está implementado no projeto com:
- botões de exemplo para preenchimento rápido
- campo de token da Hugging Face
- requisição para tradução
- requisição POST para análise de sentimento
- tratamento de erros e mensagens de status :contentReference[oaicite:1]{index=1} :contentReference[oaicite:2]{index=2}

---

## Tecnologias utilizadas

- **HTML5** para a estrutura da página
- **CSS3** para estilização e responsividade
- **JavaScript** para manipulação do DOM, chamadas HTTP e regras da aplicação
- **API MyMemory** para tradução de português para inglês
- **Hugging Face Inference API** para classificação de sentimento com IA

A documentação da MyMemory informa que a tradução pode ser feita via requisição `GET`, usando os parâmetros `q` para o texto e `langpair` para o par de idiomas, como `pt|en`. 

A Hugging Face disponibiliza inferência para classificação de texto e outros tipos de tarefas por meio de sua infraestrutura de Inference Providers.

---

## Modelo utilizado

Foi utilizado o modelo:

`distilbert-base-uncased-finetuned-sst-2-english`

Esse modelo é um checkpoint do DistilBERT ajustado para o dataset **SST-2**, voltado para classificação de sentimento em inglês. Segundo o model card, ele alcança **91,3% de acurácia** no conjunto de validação do SST-2. :contentReference[oaicite:5]{index=5}

Como o modelo foi treinado para inglês, o sistema traduz primeiro o texto em português antes de enviá-lo para análise.

---

## Autor

**Marlon Reis** 

**Victor Manoel** 

**Erick Fernandes**  

Projeto acadêmico desenvolvido para a disciplina de **Inteligência Artificial, APIs e Computação Cognitiva**, com foco na integração de aplicações web com modelos de IA treinados.
