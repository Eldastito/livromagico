import express from "express";
import path from "path";
import fs from "fs";
import multer from "multer";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality } from "@google/genai";
import OpenAI from "openai";
import dotenv from "dotenv";
import { db as firestoreDb, auth } from "./src/lib/FirebaseDb.js";
import db from "./src/lib/db.js";

dotenv.config();
import { EntitlementManager, NormalizedPurchaseEvent } from "./src/lib/EntitlementManager.js";
import { canAdultAccessStory } from "./src/lib/entitlementChecks.js";
import { getUserEntitledStories } from "./src/lib/userEntitlements.js";

// Middleware to authenticate user
async function authenticateUser(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    if (!auth) {
        throw new Error("Firebase Auth not initialized");
    }
    const decodedToken = await auth.verifyIdToken(token);
    (req as any).user = decodedToken;
    next();
  } catch (e) {
    console.error("Auth error:", e);
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

async function authenticateAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  await authenticateUser(req, res, () => {
      const user = (req as any).user;
      if (user.email === 'eldastito@gmail.com') {
          next();
      } else {
          res.status(403).json({ error: 'Admin access required' });
      }
  });
}

const audioCache = new Map<string, string>();

function seedDefaultStory() {
    const storyId = "default-story";
    
    // Attempt to insert story
    db.prepare('INSERT OR IGNORE INTO story (id, title, published) VALUES (?, ?, ?)').run(storyId, 'Aventura Cósmica e Animais do Brasil', 1);
    
    const pages = [
      {
        id: "page-1",
        page_number: 1,
        image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop',
        text_content: 'Era uma vez, em um dia ensolarado, {name} encontrou um portal mágico cintilante no fundo do quintal. Ao cruzar, foi transportado para o centro da floresta Amazônica! Lá, encontrou um pequeno Explorador Cósmico.',
        model_src: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
        ios_src: 'https://modelviewer.dev/shared-assets/models/Astronaut.usdz',
        ambient_theme: 'birds',
        is_finale: 0
      },
      {
        id: "page-2",
        page_number: 2,
        image: 'https://images.unsplash.com/photo-1605806616949-1e87b487cb2a?q=80&w=800&auto=format&fit=crop',
        text_content: 'Caminhando pela selva fechada, {name} ouviu um barulho nas folhas. Era o grande Robô Guardião da Selva, que protegia os animais do Pantanal. Ele disse com uma voz de sino: "Bem-vindo à nossa casa esmeralda!"',
        model_src: 'https://modelviewer.dev/shared-assets/models/RobotExpressive.glb',
        ios_src: '',
        ambient_theme: 'robot',
        is_finale: 0
      },
      {
        id: "page-3",
        page_number: 3,
        image: 'https://images.unsplash.com/photo-1541094038166-bd9b7941fc36?q=80&w=800&auto=format&fit=crop',
        text_content: 'No meio das árvores, algo mágico aconteceu. Uma Raposa muito curiosa apareceu sob o sol! {name} sorriu, percebendo que aquele lugar era vivo e cheio de surpresas. A aventura estava só começando.',
        model_src: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Fox/glTF-Binary/Fox.glb',
        ios_src: '',
        ambient_theme: 'magic',
        is_finale: 0
      },
      {
        id: "page-4",
        page_number: 4,
        image: 'https://images.unsplash.com/photo-1502657874621-c400795f598f?q=80&w=800&auto=format&fit=crop',
        text_content: 'De repente, os três heróis se reuniram na clareira brilhante. {name} percebeu que todos ali se tornaram grandes amigos! Explore a realidade aumentada de toda a equipe em sua própria casa para celebrar!',
        model_src: '',
        ios_src: '',
        ambient_theme: 'magic',
        is_finale: 1
      }
    ];

    const insertPage = db.prepare('INSERT OR IGNORE INTO story_page (id, story_id, page_number, image, text_content, model_src, ios_src, ambient_theme, is_finale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    pages.forEach(p => insertPage.run(p.id, storyId, p.page_number, p.image, p.text_content, p.model_src, p.ios_src, p.ambient_theme, p.is_finale));
}

function seedFeatures() {
  const quizCount = db.prepare('SELECT COUNT(*) as count FROM page_quiz').get() as { count: number };
  if (quizCount.count === 0) {
      db.prepare('INSERT INTO page_quiz (id, page_id, question, correct_answer, options) VALUES (?, ?, ?, ?, ?)').run("q1", "page-2", "Qual animal protege o Pantanal?", "Robô", "Raposa,Robô,Astronauta");
      db.prepare('INSERT INTO page_quiz (id, page_id, question, correct_answer, options) VALUES (?, ?, ?, ?, ?)').run("q2", "page-3", "Quem apareceu sob o sol?", "Raposa", "Robô,Astronauta,Raposa");
      
      db.prepare('INSERT INTO page_curiosity (id, page_id, content) VALUES (?, ?, ?)').run("c1", "page-1", "A floresta Amazônica é a maior floresta tropical do mundo!");
      db.prepare('INSERT INTO page_curiosity (id, page_id, content) VALUES (?, ?, ?)').run("c2", "page-3", "Raposas são animais muito inteligentes e curiosos, capazes de resolver problemas complexos!");
  }
}

function seedNinoStory() {
  const storyId = "nino-story";
  db.prepare('INSERT OR IGNORE INTO story (id, title, published) VALUES (?, ?, ?)').run(storyId, 'Nino e a Liga dos Guardiões do Lugar Certo', 1);
    
  // Page 1
  db.prepare('INSERT OR IGNORE INTO story_page (id, story_id, page_number, image, text_content, model_src, ios_src, ambient_theme, is_finale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run("nino-p1", storyId, 1, 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?q=80&w=800&auto=format&fit=crop', 'Era uma vez uma criança chamada {name}, que adorava descobrir coisas novas. Certo dia, enquanto caminhava com Lia e Téo perto de uma trilha, {name} ouviu um som diferente. De repente, Nino, o Guaxinim Guardião apareceu!', '', '', 'birds', 0);
    
  db.prepare('INSERT OR IGNORE INTO page_quiz (id, page_id, question, correct_answer, options) VALUES (?, ?, ?, ?, ?)')
    .run("nino-q1", "nino-p1", "Quando vemos lixo no chão, o que devemos fazer?", "Colocar no lugar certo", "Chutar para longe,Colocar no lugar certo,Fingir que não vimos");
    
  db.prepare('INSERT OR IGNORE INTO page_curiosity (id, page_id, content) VALUES (?, ?, ?)')
    .run("nino-c1", "nino-p1", "O lixo jogado no chão pode viajar com o vento e com a chuva até rios, praias e florestas.");
    
  // Page 2
  db.prepare('INSERT OR IGNORE INTO story_page (id, story_id, page_number, image, text_content, model_src, ios_src, ambient_theme, is_finale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run("nino-p2", storyId, 2, 'https://images.unsplash.com/photo-1549609237-775657731a31?q=80&w=800&auto=format&fit=crop', 'Nino abriu sua mochila e tirou um mapa feito de folhas, sementes e luz. Nele, quatro lugares piscavam: Praia, Rio, Floresta e Montanha. Téo olhou para {name}. — Você decide por onde começar!', '', '', 'magic', 0);
    
  // Choices for Page 2
  db.prepare('INSERT OR IGNORE INTO story_page_choice (id, page_id, label, next_page_id) VALUES (?, ?, ?, ?)')
    .run("c-beach", "nino-p2", "Ir para a praia", "nino-p3a");
  db.prepare('INSERT OR IGNORE INTO story_page_choice (id, page_id, label, next_page_id) VALUES (?, ?, ?, ?)')
    .run("c-river", "nino-p2", "Ir para o rio", "nino-p3b");
  db.prepare('INSERT OR IGNORE INTO story_page_choice (id, page_id, label, next_page_id) VALUES (?, ?, ?, ?)')
    .run("c-forest", "nino-p2", "Ir para a floresta", "nino-p3c");
  db.prepare('INSERT OR IGNORE INTO story_page_choice (id, page_id, label, next_page_id) VALUES (?, ?, ?, ?)')
    .run("c-mountain", "nino-p2", "Ir para a montanha", "nino-p3d");

  // Page 3A (Beach)
  db.prepare('INSERT OR IGNORE INTO story_page (id, story_id, page_number, image, text_content, model_src, ios_src, ambient_theme, is_finale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run("nino-p3a", storyId, 3, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop', '{name}, Lia, Téo e Nino chegaram à praia. O mar brilhava, mas perto das pedras havia sacolas e copos. De repente, Tuca, uma tartaruga-marinha apareceu. "Eu achei que aquela sacola fosse uma água-viva", disse ela.', '', '', 'birds', 0);
    
  db.prepare('INSERT OR IGNORE INTO page_quiz (id, page_id, question, correct_answer, options) VALUES (?, ?, ?, ?, ?)')
    .run("nino-q3a", "nino-p3a", "Por que a sacola plástica é perigosa para a tartaruga?", "Porque pode parecer comida", "Porque pode parecer comida,Porque vira brinquedo,Porque faz cócegas");
    
  db.prepare('INSERT OR IGNORE INTO page_curiosity (id, page_id, content) VALUES (?, ?, ?)')
    .run("nino-c3a", "nino-p3a", "Tartarugas marinhas podem confundir plástico com animais gelatinosos, como águas-vivas.");

  // Page 3B (River)
  db.prepare('INSERT OR IGNORE INTO story_page (id, story_id, page_number, image, text_content, model_src, ios_src, ambient_theme, is_finale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run("nino-p3b", storyId, 3, 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=800&auto=format&fit=crop', 'O mapa brilhou e levou todos para a beira de um rio. Mel, uma capivara simpática, apontou para um vidro quebrado. Nino falou: "O rio não faz o lixo desaparecer. Ele pode levar o lixo para outros lugares e machucar muitos animais pelo caminho."', '', '', 'birds', 0);
    
  db.prepare('INSERT OR IGNORE INTO page_quiz (id, page_id, question, correct_answer, options) VALUES (?, ?, ?, ?, ?)')
    .run("nino-q3b", "nino-p3b", "O que pode acontecer se deixarmos vidro quebrado perto do rio?", "Um animal pode cortar a patinha", "Um animal pode cortar a patinha,O vidro vira pedra mágica,O rio limpa tudo sozinho");
    
  db.prepare('INSERT OR IGNORE INTO page_curiosity (id, page_id, content) VALUES (?, ?, ?)')
    .run("nino-c3b", "nino-p3b", "Muitos animais bebem água nos rios e caminham pelas margens. Por isso, lixo perto da água é muito perigoso.");

  // Page 3C (Forest)
  db.prepare('INSERT OR IGNORE INTO story_page (id, story_id, page_number, image, text_content, model_src, ios_src, ambient_theme, is_finale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run("nino-p3c", storyId, 3, 'https://images.unsplash.com/photo-1448375240586-8827038d1502?q=80&w=800&auto=format&fit=crop', 'A próxima luz do mapa levou todos para a floresta. Nino explicou: "Muitos animais sentem cheiro de comida nas embalagens. Eles tentam mexer e podem ficar presos". {name} viu Pipo, o macaquinho, preso numa dessas embalagens.', '', '', 'birds', 0);
    
  db.prepare('INSERT OR IGNORE INTO page_quiz (id, page_id, question, correct_answer, options) VALUES (?, ?, ?, ?, ?)')
    .run("nino-q3c", "nino-p3c", "Por que embalagens com cheiro de comida são perigosas?", "Porque os animais podem tentar comer ou ficar presos", "Porque os animais podem tentar comer ou ficar presos,Porque deixam a floresta mais bonita,Porque viram brinquedos seguros");
    
  db.prepare('INSERT OR IGNORE INTO page_curiosity (id, page_id, content) VALUES (?, ?, ?)')
    .run("nino-c3c", "nino-p3c", "Animais exploram o mundo com o nariz, a boca, as patas e o bico.");
    
  // Page 3D (Mountain)
  db.prepare('INSERT OR IGNORE INTO story_page (id, story_id, page_number, image, text_content, model_src, ios_src, ambient_theme, is_finale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run("nino-p3d", storyId, 3, 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop', 'O último brilho do mapa levou todos para uma montanha. Zuzu, o passarinho, tentava voar. "Minha asa quase ficou presa naquela linha!", disse ele. Nino apontou para cima: "Linhas, fios e sacolas podem prender aves e impedir que elas voem."', '', '', 'birds', 0);
    
  db.prepare('INSERT OR IGNORE INTO page_quiz (id, page_id, question, correct_answer, options) VALUES (?, ?, ?, ?, ?)')
    .run("nino-q3d", "nino-p3d", "Por que linhas e sacolas podem ser perigosas para aves?", "Porque podem prender asas e patinhas", "Porque podem prender asas e patinhas,Porque fazem os pássaros cantar,Porque viram nuvens");
    
  db.prepare('INSERT OR IGNORE INTO page_curiosity (id, page_id, content) VALUES (?, ?, ?)')
    .run("nino-c3d", "nino-p3d", "O vento pode carregar um lixo pequeno para muito longe.");

  // Page 4A (Beach Cleanup)
  db.prepare('INSERT OR IGNORE INTO story_page (id, story_id, page_number, image, text_content, model_src, ios_src, ambient_theme, is_finale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run("nino-p4a", storyId, 4, 'https://images.unsplash.com/photo-1549609237-775657731a31?q=80&w=800&auto=format&fit=crop', 'Nino colocou três lixeiras coloridas na areia. "Agora precisamos separar tudo com cuidado", disse ele. Téo pegou uma garrafa plástica. "Ela não pertence à areia, nem ao mar. Ela precisa ir para a reciclagem."', '', '', 'magic', 0);
  db.prepare('INSERT OR IGNORE INTO page_quiz (id, page_id, question, correct_answer, options) VALUES (?, ?, ?, ?, ?)')
    .run("nino-q4a", "nino-p4a", "Onde devemos colocar a garrafa plástica?", "Na lixeira correta", "Na lixeira correta,Na areia,Perto da água");

  // Page 4B (River Cleanup)
  db.prepare('INSERT OR IGNORE INTO story_page (id, story_id, page_number, image, text_content, model_src, ios_src, ambient_theme, is_finale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run("nino-p4b", storyId, 4, 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=800&auto=format&fit=crop', 'Quando todos terminaram de recolher os vidros, Luna, a corujinha, pousou em um galho. "Ainda falta uma coisa", disse ela, apontando para uma pilha velha. Nino explicou: "Pilhas e baterias podem soltar substâncias que fazem mal para a água."', '', '', 'night', 0);
  db.prepare('INSERT OR IGNORE INTO page_quiz (id, page_id, question, correct_answer, options) VALUES (?, ?, ?, ?, ?)')
    .run("nino-q4b", "nino-p4b", "Onde devemos descartar pilhas e baterias?", "Em ponto de coleta especial", "Em ponto de coleta especial,Dentro do rio,Debaixo da terra");

  // Page 4C (Forest Cleanup)
  db.prepare('INSERT OR IGNORE INTO story_page (id, story_id, page_number, image, text_content, model_src, ios_src, ambient_theme, is_finale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run("nino-p4c", storyId, 4, 'https://images.unsplash.com/photo-1448375240586-8827038d1502?q=80&w=800&auto=format&fit=crop', 'Depois que Pipo ficou livre, Nino abriu sua mochila: "Regra dos guardiões: tudo que levamos para a natureza precisa voltar com a gente". {name} encontrou um papelzinho brilhando. Um visitante cuidadoso não deixa rastro de lixo!', '', '', 'birds', 0);
  db.prepare('INSERT OR IGNORE INTO page_quiz (id, page_id, question, correct_answer, options) VALUES (?, ?, ?, ?, ?)')
    .run("nino-q4c", "nino-p4c", "O que fazer com embalagens?", "Levar de volta e jogar no lugar certo", "Levar de volta e jogar no lugar certo,Esconder embaixo das folhas,Deixar para outra pessoa");

  // Page 4D (Mountain Cleanup)
  db.prepare('INSERT OR IGNORE INTO story_page (id, story_id, page_number, image, text_content, model_src, ios_src, ambient_theme, is_finale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run("nino-p4d", storyId, 4, 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop', 'Atrás de uma pedra, Dara, uma filhote de onça, olhava para uma lata brilhante. "Não coloque o focinho aí!", avisou Nino. "Animais curiosos podem prender o focinho em latas". Téo pegou a lata com cuidado. Ela precisa ir para a lixeira.', '', '', 'birds', 0);
  db.prepare('INSERT OR IGNORE INTO page_quiz (id, page_id, question, correct_answer, options) VALUES (?, ?, ?, ?, ?)')
    .run("nino-q4d", "nino-p4d", "O que fazer com uma lata encontrada na natureza?", "Colocar na lixeira correta", "Colocar na lixeira correta,Dar para brincar,Deixar atrás da pedra");

  // Back to Map links (need to be added to choices)
  db.prepare('INSERT OR IGNORE INTO story_page_choice (id, page_id, label, next_page_id) VALUES (?, ?, ?, ?)')
    .run("c-back-a", "nino-p4a", "Voltar ao mapa", "nino-p2");
  db.prepare('INSERT OR IGNORE INTO story_page_choice (id, page_id, label, next_page_id) VALUES (?, ?, ?, ?)')
    .run("c-back-b", "nino-p4b", "Voltar ao mapa", "nino-p2");
  db.prepare('INSERT OR IGNORE INTO story_page_choice (id, page_id, label, next_page_id) VALUES (?, ?, ?, ?)')
    .run("c-back-c", "nino-p4c", "Voltar ao mapa", "nino-p2");
  db.prepare('INSERT OR IGNORE INTO story_page_choice (id, page_id, label, next_page_id) VALUES (?, ?, ?, ?)')
    .run("c-back-d", "nino-p4d", "Voltar ao mapa", "nino-p2");


  // Page 5 (Finale)
  db.prepare('INSERT OR IGNORE INTO story_page (id, story_id, page_number, image, text_content, model_src, ios_src, ambient_theme, is_finale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run("nino-p5", storyId, 5, 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?q=80&w=800&auto=format&fit=crop', 'Quando as quatro missões terminaram, o mapa brilhou. Tuca, Mel, Pipo, Zuzu, Dara e Luna apareceram. "Hoje você aprendeu uma coisa importante", disse Nino. "Lixo pequeno pode causar um problema grande, mas uma atitude pequena pode salvar muitos animais!"', '', '', 'magic', 1);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  console.log("Starting server initialization...");
  app.use(express.json());

  try {
    console.log("Seeding stories...");
    seedDefaultStory();
    seedFeatures();
    seedNinoStory();
    console.log("Seeding complete.");
  } catch(e) {
    console.error("DB seed error:", e);
  }

  app.get("/api/test-firebase", async (req, res) => {
    try {
      const docRef = firestoreDb.collection('test').doc('connection');
      await docRef.set({ status: 'ok', timestamp: new Date() });
      const doc = await docRef.get();
      res.json({ success: true, data: doc.data() });
    } catch (e) {
      console.error("Firebase test error:", e);
      res.status(500).json({ error: "Firebase connection failed", details: e });
    }
  });

  // Admin routes config
  app.get("/api/stories", (req, res) => {
    const stories = db.prepare('SELECT * FROM story').all();
    res.json(stories);
  });

  // Webhooks
  app.post("/api/webhooks/hotmart", async (req, res) => {
    console.log("Received Hotmart webhook", req.body);
    
    // Basic normalization - needs to be specific to Hotmart's payload schema
    const event: NormalizedPurchaseEvent = {
        provider: 'hotmart',
        eventType: req.body.event === 'PURCHASE_APPROVED' ? 'purchase_approved' : 'unknown',
        externalEventId: req.body.event_id,
        externalTransactionId: req.body.data?.purchase?.transaction,
        buyer: req.body.data?.buyer?.email ? { email: req.body.data.buyer.email } : undefined,
        product: req.body.data?.product?.id ? { externalProductId: req.body.data.product.id } : undefined,
        rawPayload: req.body
    };


    await EntitlementManager.processEvent(event);
    res.status(200).send("OK");
  });

  app.post("/api/webhooks/kiwify", async (req, res) => {
    console.log("Received Kiwify webhook", req.body);
    
    // Basic normalization - needs to be specific to Kiwify's payload schema
    const event: NormalizedPurchaseEvent = {
        provider: 'kiwify',
        eventType: req.body.event === 'order_approved' ? 'purchase_approved' : 'unknown',
        externalEventId: req.body.event_id,
        externalTransactionId: req.body.order_id,
        buyer: req.body.customer?.email ? { email: req.body.customer.email } : undefined,
        product: req.body.product_id ? { externalProductId: req.body.product_id } : undefined,
        rawPayload: req.body
    };

    await EntitlementManager.processEvent(event);
    res.status(200).send("OK");
  });

  // Admin routes
  app.get("/api/admin/commercial-products", authenticateAdmin, (req, res) => {
    const products = db.prepare('SELECT * FROM commercial_products').all();
    res.json(products);
  });

  app.post("/api/admin/commercial-products", authenticateAdmin, (req, res) => {
    const { name, slug, product_type, story_id, category_id, price_cents, is_public, status } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    db.prepare('INSERT INTO commercial_products (id, name, slug, product_type, story_id, category_id, price_cents, is_public, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(id, name, slug, product_type, story_id, category_id, price_cents, is_public ? 1 : 0, status || 'draft');
    res.json({ success: true, id });
  });

  app.get("/api/admin/external-product-mappings", authenticateAdmin, (req, res) => {
    const mappings = db.prepare('SELECT * FROM external_product_mappings').all();
    res.json(mappings);
  });

  app.post("/api/admin/external-product-mappings", authenticateAdmin, (req, res) => {
    const { provider, external_product_id, commercial_product_id, external_product_name } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    db.prepare('INSERT INTO external_product_mappings (id, provider, external_product_id, commercial_product_id, external_product_name) VALUES (?, ?, ?, ?, ?)')
      .run(id, provider, external_product_id, commercial_product_id, external_product_name);
    res.json({ success: true, id });
  });

  app.post("/api/admin/seed-stories", authenticateAdmin, (req, res) => {
    try {
        seedDefaultStory();
        seedNinoStory();
        res.json({ success: true, message: "Stories re-seeded" });
    } catch(e) {
        res.status(500).json({ error: String(e) });
    }
  });

  app.post("/api/stories", authenticateUser, (req, res) => {
    const { title } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    db.prepare('INSERT INTO story (id, title) VALUES (?, ?)').run(id, title || 'Nova História');
    res.json({ success: true, id });
  });

  app.post("/api/story/next-step", authenticateUser, async (req, res) => {
    try {
      const { storyId, currentPage, childChoice } = req.body;
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const page = db.prepare('SELECT voice_name FROM story_page WHERE story_id = ? AND page_number = ?').get(storyId, currentPage) as any;
      const voiceName = page?.voice_name || 'Zephyr';

      const prompt = `Você é um Mestre de RPG Educacional para crianças. A história atual é "${storyId}" na página ${currentPage}.
      A escolha da criança foi: "${childChoice}".
      Gere a próxima parte da história.
      Retorne APENAS um JSON estrito no formato: 
      { 
        "narrativaText": "string",
        "personagemAnimacao": "string",
        "cenarioEstado": "string",
        "opcoesRPG": [{"id": "string", "texto": "string"}]
      }`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: { parts: [{ text: prompt }] },
      });
      
      const jsonMatch = response.text.match(/\{.*\}/s);
      if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          parsed.voiceName = voiceName;
          console.log("AI Response for RPG: ", parsed);
          res.json(parsed);
      } else {
          console.error("AI Response not JSON: ", response.text);
          res.status(500).json({ error: "Formato inválido do modelo", details: response.text });
      }
    } catch (e: any) {
      console.error("Error in /api/story/next-step:", e);
      res.status(500).json({ error: "Erro no RPG", details: e.message });
    }
  });

  // Child Profiles API
  app.get("/api/me/children", authenticateUser, (req, res) => {
    const userId = (req as any).user.uid;
    const children = db.prepare('SELECT * FROM child_profiles WHERE adult_user_id = ? AND status = "active"').all(userId);
    res.json(children);
  });

  app.post("/api/me/children", authenticateUser, (req, res) => {
    const userId = (req as any).user.uid;
    const { nickname, avatar, age_range } = req.body;
    if (!nickname) return res.status(400).json({ error: "Nickname is required" });
    
    const id = Math.random().toString(36).substr(2, 9);
    db.prepare('INSERT INTO child_profiles (id, adult_user_id, nickname, avatar, age_range) VALUES (?, ?, ?, ?, ?)')
      .run(id, userId, nickname, avatar, age_range);
    res.json({ success: true, id });
  });

  app.put("/api/me/children/:id", authenticateUser, (req, res) => {
    const userId = (req as any).user.uid;
    const { nickname, avatar, age_range } = req.body;
    
    const result = db.prepare('UPDATE child_profiles SET nickname = ?, avatar = ?, age_range = ? WHERE id = ? AND adult_user_id = ?')
      .run(nickname, avatar, age_range, req.params.id, userId);
      
    if (result.changes === 0) return res.status(404).json({ error: "Child profile not found or access denied" });
    res.json({ success: true });
  });

  app.delete("/api/me/children/:id", authenticateUser, (req, res) => {
    const userId = (req as any).user.uid;
    db.prepare('UPDATE child_profiles SET status = "deleted" WHERE id = ? AND adult_user_id = ?')
      .run(req.params.id, userId);
    res.json({ success: true });
  });

  app.get("/api/me/library", authenticateUser, async (req, res) => {
    const user = (req as any).user;
    try {
        const storyIds = await getUserEntitledStories(user.uid);
        
        const allStories = db.prepare('SELECT * FROM story').all();
        
        const storiesWithStatus = allStories.map((story: any) => ({
            ...story,
            isUnlocked: storyIds.includes(story.id) || !story.is_paid
        }));
        
        res.json(storiesWithStatus);
    } catch (error) {
        console.error("Error in /api/me/library:", error);
        res.status(500).json({ error: "Failed to load library" });
    }
  });

  app.post("/api/stories/:id", (req, res) => {
    const { base_prompt, published, title } = req.body;
    const story = db.prepare('SELECT * FROM story WHERE id = ?').get(req.params.id) as any;
    if (story) {
      const p_base = base_prompt !== undefined ? base_prompt : story.base_prompt;
      const p_pub = published !== undefined ? published : story.published;
      const p_title = title !== undefined ? title : story.title;
      db.prepare('UPDATE story SET base_prompt = ?, published = ?, title = ? WHERE id = ?').run(p_base, p_pub ? 1 : 0, p_title, req.params.id);
    }
    res.json({ success: true });
  });

  app.get("/api/stories/:id/pages", async (req, res) => {
    const story = db.prepare('SELECT * FROM story WHERE id = ?').get(req.params.id) as any;
    if (!story) return res.status(404).json({ error: "Story not found" });

    const authHeader = req.headers.authorization;
    let user = null;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split('Bearer ')[1];
        try {
            user = await auth?.verifyIdToken(token);
        } catch (e) {
            console.error("Auth error:", e);
        }
    }

    if (story.is_paid) {
        if (!user) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        const hasAccess = await canAdultAccessStory(user.uid, story.id);
        if (!hasAccess) {
            return res.status(403).json({ error: "Access denied" });
        }
    }

    const pages = db.prepare('SELECT * FROM story_page WHERE story_id = ? ORDER BY page_number ASC').all(req.params.id) as any[];
    
    const pagesWithData = pages.map(page => ({
        ...page,
        quiz: db.prepare('SELECT * FROM page_quiz WHERE page_id = ?').all(page.id),
        curiosity: db.prepare('SELECT * FROM page_curiosity WHERE page_id = ?').all(page.id)
    }));

    res.json(pagesWithData);
  });

  app.post("/api/stories/:id/pages", (req, res) => {
    const page = req.body;
    page.id = page.id || Math.random().toString(36).substr(2, 9);
    const isEditing = !!db.prepare('SELECT id FROM story_page WHERE id = ?').get(page.id);
    if(isEditing) {
      db.prepare('UPDATE story_page SET page_number=?, image=?, text_content=?, voice_name=?, model_src=?, ios_src=?, ambient_theme=?, is_finale=? WHERE id=?')
        .run(page.page_number, page.image, page.text_content, page.voice_name || 'Zephyr', page.model_src, page.ios_src, page.ambient_theme, page.is_finale ? 1 : 0, page.id);
    } else {
      db.prepare('INSERT INTO story_page (id, story_id, page_number, image, text_content, voice_name, model_src, ios_src, ambient_theme, is_finale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .run(page.id, req.params.id, page.page_number, page.image, page.text_content, page.voice_name || 'Zephyr', page.model_src, page.ios_src, page.ambient_theme, page.is_finale ? 1 : 0);
    }
    res.json({ success: true, id: page.id });
  });
  
  app.delete("/api/stories/:storyId/pages/:id", (req, res) => {
    db.prepare('DELETE FROM story_page WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // Choices
  app.get("/api/pages/:pageId/choices", (req, res) => {
    const choices = db.prepare('SELECT * FROM story_page_choice WHERE page_id = ?').all(req.params.pageId);
    res.json(choices);
  });

  app.post("/api/pages/:pageId/choices", (req, res) => {
    const { id, label, next_page_id } = req.body;
    const choiceId = id || Math.random().toString(36).substr(2, 9);
    
    // Check if choice exists
    const exists = !!db.prepare('SELECT id FROM story_page_choice WHERE id = ?').get(choiceId);
    if (exists) {
      db.prepare('UPDATE story_page_choice SET label = ?, next_page_id = ? WHERE id = ?')
        .run(label, next_page_id, choiceId);
    } else {
      db.prepare('INSERT INTO story_page_choice (id, page_id, label, next_page_id) VALUES (?, ?, ?, ?)')
        .run(choiceId, req.params.pageId, label, next_page_id);
    }
    res.json({ success: true, id: choiceId });
  });

  app.delete("/api/choices/:id", (req, res) => {
    db.prepare('DELETE FROM story_page_choice WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/quiz/:id", (req, res) => {
    db.prepare('DELETE FROM page_quiz WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/curiosity/:id", (req, res) => {
    db.prepare('DELETE FROM page_curiosity WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // Proxy for 3D models to bypass CORS
  app.get("/api/proxy-model", async (req, res) => {
    const modelUrl = req.query.url as string;
    if (!modelUrl) return res.status(400).json({ error: "No URL provided" });
    
    try {
      const response = await fetch(modelUrl);
      if (!response.ok) throw new Error("Failed to fetch model");
      
      const buffer = await response.arrayBuffer();
      res.setHeader('Content-Type', response.headers.get('Content-Type') || 'application/octet-stream');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.send(Buffer.from(buffer));
    } catch (e) {
      res.status(500).json({ error: "Proxy error" });
    }
  });

  // Quiz
  app.get("/api/pages/:pageId/quiz", (req, res) => {
    const quiz = db.prepare('SELECT * FROM page_quiz WHERE page_id = ?').all(req.params.pageId);
    res.json(quiz);
  });

  app.post("/api/pages/:pageId/quiz", (req, res) => {
    const { id, question, correct_answer, options } = req.body;
    const quizId = id || Math.random().toString(36).substr(2, 9);
    
    const exists = !!db.prepare('SELECT id FROM page_quiz WHERE id = ?').get(quizId);
    if (exists) {
      db.prepare('UPDATE page_quiz SET question = ?, correct_answer = ?, options = ? WHERE id = ?')
        .run(question, correct_answer, options, quizId);
    } else {
      db.prepare('INSERT INTO page_quiz (id, page_id, question, correct_answer, options) VALUES (?, ?, ?, ?, ?)')
        .run(quizId, req.params.pageId, question, correct_answer, options);
    }
    res.json({ success: true, id: quizId });
  });

  // Curiosity
  app.get("/api/pages/:pageId/curiosity", (req, res) => {
    const cur = db.prepare('SELECT * FROM page_curiosity WHERE page_id = ?').all(req.params.pageId);
    res.json(cur);
  });

  app.post("/api/pages/:pageId/curiosity", (req, res) => {
    const { id, content } = req.body;
    const curId = id || Math.random().toString(36).substr(2, 9);
    
    const exists = !!db.prepare('SELECT id FROM page_curiosity WHERE id = ?').get(curId);
    if (exists) {
      db.prepare('UPDATE page_curiosity SET content = ? WHERE id = ?')
        .run(content, curId);
    } else {
      db.prepare('INSERT INTO page_curiosity (id, page_id, content) VALUES (?, ?, ?)')
        .run(curId, req.params.pageId, content);
    }
    res.json({ success: true, id: curId });
  });

  const uploadDir = path.join('/tmp', 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  
  app.use('/uploads', express.static(uploadDir));

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/[^a-zA-Z0-9.-]/g, ''))
  });
  const upload = multer({ storage });

  app.get("/api/media", (req, res) => {
    const media = db.prepare('SELECT * FROM media ORDER BY created_at DESC').all();
    res.json(media);
  });

  app.post("/api/media", upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    
    // determine type vaguely
    const ext = path.extname(req.file.originalname).toLowerCase();
    const isModel = ext === '.glb' || ext === '.gltf' || ext === '.usdz';
    const type = isModel ? 'model' : 'image';
    
    const url = `/uploads/${req.file.filename}`;
    const id = Math.random().toString(36).substr(2, 9);
    
    db.prepare('INSERT INTO media (id, name, type, url) VALUES (?, ?, ?, ?)')
      .run(id, req.file.originalname, type, url);
      
    res.json({ success: true, id, url, type, name: req.file.originalname });
  });
  
  app.delete("/api/media/:id", (req, res) => {
    const media = db.prepare('SELECT * FROM media WHERE id = ?').get(req.params.id) as any;
    if (media) {
      const filePath = path.join(uploadDir, path.basename(media.url));
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      db.prepare('DELETE FROM media WHERE id = ?').run(req.params.id);
    }
    res.json({ success: true });
  });

  // Image Generation Endpoint
  app.post("/api/generate-image", async (req, res) => {
     try {
       const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
       const prompt = req.body.prompt;
       if (!prompt) return res.status(400).json({ error: "No prompt provided" });
       
       const response = await ai.models.generateContent({
         model: 'gemini-3.5-flash',
         contents: {
           parts: [
             { text: prompt },
           ],
         },
         config: {
           imageConfig: {
             aspectRatio: "1:1"
           }
         }
       });
       
       let base64Image = null;
       for (const part of response.candidates?.[0]?.content?.parts || []) {
         if (part.inlineData) {
           base64Image = part.inlineData.data;
           break;
         }
       }
       
       if (!base64Image) {
         throw new Error("Não foi possível gerar a imagem (sem dados na resposta).");
       }
       const filename = Date.now() + '-generated.jpg';
       const filePath = path.join(uploadDir, filename);
       fs.writeFileSync(filePath, Buffer.from(base64Image, 'base64'));
       
       const url = `/uploads/${filename}`;
       const id = Math.random().toString(36).substr(2, 9);
       
       db.prepare('INSERT INTO media (id, name, type, url) VALUES (?, ?, ?, ?)')
         .run(id, 'Imagem Gerada (IA)', 'image', url);
         
       res.json({ success: true, id, url });
     } catch (e: any) {
        console.error(e);
        res.status(500).json({ error: e.message || "Erro ao gerar imagem" });
     }
  });

  // Narrative Generation Endpoint
  app.post("/api/generate-story", async (req, res) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const { prompt, context } = req.body;
      if (!prompt) return res.status(400).json({ error: "No prompt provided" });
      
      const fullPrompt = `${context ? `Contexto da história: ${context}\n\n` : ''}Gere a próxima parte da história com base neste prompt: "${prompt}".
      Retorne APENAS um JSON no formato: { "text_content": "texto da página", "image_prompt": "prompt detalhado para gerar a imagem desta cena" }`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: { parts: [{ text: fullPrompt }] },
      });
      
      const text = response.text;
      // Simple parse attempt
      try {
        const jsonMatch = text.match(/\{.*\}/s);
        if (jsonMatch) {
            const data = JSON.parse(jsonMatch[0]);
            res.json(data);
        } else {
            throw new Error("Formato inválido retornado pela IA");
        }
      } catch (e) {
        res.status(500).json({ error: "Erro ao processar resposta da IA", raw: text });
      }
    } catch (e: any) {
       console.error(e);
       res.status(500).json({ error: e.message || "Erro ao gerar história" });
    }
  });

  // Webhooks
  app.post("/api/webhooks/hotmart", express.json(), async (req, res) => {
    // Basic implementation for Phase 2
    const payload = req.body;
    
    // Normalize and process
    const event: NormalizedPurchaseEvent = {
        provider: 'hotmart',
        eventType: payload.data?.status === 'approved' ? 'purchase_approved' 
                  : payload.data?.status === 'refunded' ? 'purchase_refunded' 
                  : payload.data?.status === 'cancelled' ? 'subscription_cancelled'
                  : 'unknown',
        externalEventId: payload.id || Math.random().toString(36),
        externalTransactionId: payload.data?.transaction,
        buyer: { email: payload.data?.buyer?.email },
        product: { externalProductId: payload.data?.product?.id?.toString() },
        rawPayload: payload
    };
    
    await EntitlementManager.processEvent(event);
    res.status(200).json({ status: 'ok' });
  });

  // API endpoints
  app.post("/api/tts", async (req, res) => {
    const { text, voiceName = "Zephyr" } = req.body;
    console.log("DEBUG /api/tts: Received voiceName:", voiceName, "for text:", text);
    if (!text) {
        return res.status(400).json({ error: "Text is required" });
    }
    const cacheKey = `${voiceName}:${text}`;

    try {
      if (audioCache.has(cacheKey)) {
        return res.json({ audio: audioCache.get(cacheKey) });
      }

      // Gemini does not support direct audio output modality for TTS currently.
      console.log("Skipping Gemini as it does not support TTS.");
      
      // Fallback to OpenAI
      if (process.env.OPENAI_API_KEY) {
        console.log("Attempting OpenAI fallback");
        try {
          const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
          
          // Map internal voice names to OpenAI voices
          const voiceMapping: Record<string, string> = {
            'Zephyr': 'alloy',
            'Nova': 'nova',
            'Onyx': 'onyx',
            'Shimmer': 'shimmer',
            'Echo': 'echo'
          };
          const mappedVoice = voiceMapping[voiceName as string] || 'alloy';
          console.log(`DEBUG /api/tts: Attempting to map voiceName: ${voiceName}. Result: ${mappedVoice}`);

          const response = await openai.audio.speech.create({
            model: "tts-1",
            voice: mappedVoice as any,
            input: text,
          });
          const buffer = Buffer.from(await response.arrayBuffer());
          const base64Audio = buffer.toString('base64');
          audioCache.set(cacheKey, base64Audio);
          return res.json({ audio: base64Audio });
        } catch (openaiError: any) {
          console.error("OpenAI fallback failed:", openaiError);
          return res.status(500).json({ error: "TTS fallback failed", details: openaiError.message });
        }
      } else {
        console.error("OpenAI API key missing for fallback");
      }
      
      res.status(500).json({ error: "Failed to generate TTS audio" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Internal TTS error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
