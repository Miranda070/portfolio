// Edite este arquivo para atualizar o site.
export type Grupo = { area: string; itens: string[] };

export type Projeto = {
  id?: string;
  ordem?: number;
  nome: string;
  descricao: string;
  tecnologias: string[];
  imagem: string; // ex.: "/projetos/projeto1.png" (salve o arquivo em public/projetos/)
  codigo: string; // link do repositório
  demo: string; // link do site no ar
};

export const perfil = {
  nome: "Isabela Miranda",
  cargo: "Desenvolvedora Full Stack",
  resumo: "Desenvolvo aplicações web completas com TypeScript, da interface ao banco de dados.",
  sobre: [
    "Sou desenvolvedora Full Stack e estudante de Engenharia de Software, com foco no desenvolvimento de aplicações web completas, utilizando TypeScript como principal tecnologia.",
    "Atuo na construção de interfaces com React e Vite, no desenvolvimento de APIs REST com Node.js e Express e na modelagem e integração de bancos de dados relacionais e não relacionais, como MySQL e MongoDB. Tenho experiência com projetos reais, envolvendo autenticação, controle de acesso, painéis administrativos e deploy.",
    "Também possuo conhecimentos em infraestrutura de TI, redes de computadores, administração de sistemas e suporte técnico, com atuação em configuração, manutenção e diagnóstico de ambientes computacionais.",
    "Valorizo código bem estruturado, tipagem consistente, interfaces responsivas e soluções que priorizem organização, desempenho e manutenibilidade.",
  ],
};

export const fotos = { capa: "/art/cidade.svg" };

export const stack: Grupo[] = [
  { area: "Linguagens", itens: ["TypeScript", "JavaScript"] },
  { area: "Front-end", itens: ["React", "Next.js", "Vite"] },
  { area: "Back-end", itens: ["Node.js", "Express", "API REST"] },
  { area: "Banco de dados", itens: ["MySQL", "MongoDB"] },
];

const descricao = "Descreva o objetivo do projeto, sua participação e o resultado alcançado.";

// Exemplos: aparecem só enquanto o banco não estiver configurado.
export const projetos: Projeto[] = [
  { nome: "Projeto 1", descricao, tecnologias: ["TypeScript", "React", "Vite"], imagem: "", codigo: "", demo: "" },
  { nome: "Projeto 2", descricao, tecnologias: ["TypeScript", "Node.js", "Express", "MySQL"], imagem: "", codigo: "", demo: "" },
  { nome: "Projeto 3", descricao, tecnologias: ["TypeScript", "API REST", "MongoDB"], imagem: "", codigo: "", demo: "" },
];

// Os campos vazios não aparecem no site.
export const contato = {
  email: "",
  github: "https://github.com/Miranda070",
  linkedin: "https://www.linkedin.com/in/isabela-miranda-3b2538324/",
};
