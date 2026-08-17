import type { Project } from "@/lib/taxonomy";

export const project: Project = {
  meta: {
    slug: "prototype-moba-unity",
    title: "Prototype de MOBA sous Unity",
    summary:
      "Un prototype 3D : champions décrits en ScriptableObject, déplacement sur NavMesh dont la rotation est reprise à la main, sélection d'unités au rectangle et fenêtres d'éditeur avec prévisualisation 3D. Le système de hitbox visé, en 2D mathématique sur le plan XZ, est documenté mais pas écrit, et le projet est en pause depuis mars 2026.",
    year: 2026,
    updated: "2026-08-17",
    role: "Conception technique et développement : entité champion, déplacement et navigation, sélection d'unités, outillage d'éditeur et tests PlayMode.",
    themes: ["unity", "dotnet"],
    stack: [
      "Unity 6000.3.6f1",
      "C#",
      "URP 17.3.0",
      "AI Navigation",
      "Cinemachine 3.1.5",
      "Input System",
      "Unity Test Framework",
    ],
    keywords: ["unity", "csharp", "gameplay", "tests"],
    aliases: [
      "multiplayer online battle arena",
      "pathfinding",
      "navmeshagent",
      "camera",
      "sorts",
      "spell",
      "box select",
      "formation",
      "rts",
      "vue du dessus",
      "top down",
      "outillage editeur",
      "editor window",
      "unity 6",
      "tests automatises",
    ],
  },
  body: [
    "Ce prototype explore les fondations d'un MOBA en 3D sous Unity 6000.3.6f1 : 43 fichiers C#, environ 5 800 lignes, 94 commits entre le 4 février et le 18 mars 2026 — puis plus rien. Le projet est en pause depuis, mis de côté au profit du roguelite, et autant le dire d'emblée plutôt que de laisser croire à un chantier actif. La scène unique est restée proche de la scène par défaut d'Unity et les prefabs de champions s'appellent encore test1, test2 et bouboul : le travail est dans les systèmes, pas dans le niveau.",
    "Un champion est une entité composée : le composant Champion exige par [RequireComponent] son animator, son mouvement, son combat et sa hitbox, et lit ses caractéristiques dans un ChampionData en ScriptableObject, de sorte qu'équilibrer un personnage ne demande pas de toucher au code. Le déplacement encapsule un NavMeshAgent, avec une correction qui résume assez bien le genre : la rotation automatique de l'agent est désactivée, puis reprise à la main à 720 degrés par seconde. Un NavMeshAgent pivote instantanément vers sa destination, ce qui passe inaperçu de près mais devient illisible dans un jeu vu du dessus, où l'orientation d'un personnage est précisément l'information qui dit ce qu'il est en train de faire. Dans le même esprit, le rayon d'évitement d'obstacle est tenu distinct du rayon de hitbox : le premier sert à ne pas se rentrer dedans, le second à être touché, et les confondre donne soit des unités qui se bousculent, soit des coups qui portent dans le vide.",
    "La sélection d'unités est la partie la plus aboutie, et la seule couverte par des tests dédiés : un rectangle de sélection qui prend plusieurs alliés d'un geste, complété par un calcul de formation pour qu'un ordre donné à un groupe ne l'envoie pas tout entier sur le même point. Treize tests PlayMode, tous verts, tiennent ce périmètre. Côté outillage, ChampionBuilderWindow et SpellBuilderWindow sont deux fenêtres d'éditeur maison qui affichent un rendu de prévisualisation en 3D : régler la portée d'un sort en la voyant coûte moins cher que d'entrer un nombre, lancer le jeu, puis juger de mémoire.",
    "Le cœur de combat visé n'est pas écrit, et c'est la décision la plus intéressante du dossier : un système de hitbox en 2D mathématique pure sur le plan XZ — cercles, capsules, secteurs angulaires, boîtes orientées — posé par-dessus un monde et une navigation qui restent, eux, en 3D. C'est le modèle des MOBA du genre : la 3D sert à voir et à se déplacer, la résolution des touches se fait à plat, où elle est prévisible et testable sans dépendre du moteur physique. La conception est entièrement documentée ; l'implémentation ne l'a pas suivie avant la mise en pause. Aucun package réseau n'est installé non plus : le multijoueur, pourtant contenu dans le nom du genre, n'a pas été abordé.",
  ],
};
