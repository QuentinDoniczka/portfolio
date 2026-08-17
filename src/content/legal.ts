import { CONTACT_EMAIL, SITE_NAME } from "@/content/site";
import type { LegalSection, LinkedSentence } from "@/lib/legal";

/** The LCEN names the operator twice, as editor and as publication director: one value, never two. */
const OPERATOR_NAME = "Quentin Doniczka";

type PostalAddress = {
  street: string;
  postalCode: string;
  city: string;
  country: string;
};

type LegalEditor = {
  tradeName: string;
  legalName: string;
  legalStatus: string;
  address: PostalAddress;
  siret: string;
  email: string;
  publicationDirector: string;
};

type LegalHost = {
  name: string;
  address: PostalAddress;
  url: string;
};

type LegalFiscal = {
  vatStatus: string;
  dailyRate: number;
};

type LegalEntity = {
  editor: LegalEditor;
  host: LegalHost;
  fiscal: LegalFiscal;
};

/** Single source of truth for the identity published under the LCEN: never retyped in a page. */
export const LEGAL_ENTITY: LegalEntity = {
  editor: {
    tradeName: SITE_NAME,
    legalName: OPERATOR_NAME,
    legalStatus: "Entrepreneur individuel (micro-entreprise)",
    address: {
      street: "66 rue de Zurich",
      postalCode: "67000",
      city: "Strasbourg",
      country: "France",
    },
    siret: "108 281 080 00011",
    email: CONTACT_EMAIL,
    publicationDirector: OPERATOR_NAME,
  },
  host: {
    name: "OVH SAS",
    address: {
      street: "2 rue Kellermann",
      postalCode: "59100",
      city: "Roubaix",
      country: "France",
    },
    url: "https://www.ovhcloud.com",
  },
  fiscal: {
    vatStatus: "TVA non applicable, article 293 B du CGI",
    dailyRate: 480,
  },
};

const { editor, host, fiscal } = LEGAL_ENTITY;

function formatAddress(address: PostalAddress): string {
  return `${address.street}, ${address.postalCode} ${address.city}, ${address.country}`;
}

type EditorField = {
  term: string;
  value: string;
};

type EditorIdentity = {
  heading: string;
  fields: readonly EditorField[];
  /** Last row of the list, rendered apart: its value is a mailto link, not a string. */
  emailTerm: string;
};

/** Section closed by a sentence that wraps a link, so that sentence cannot be a plain block. */
type LinkedSection = LegalSection & {
  sentence: LinkedSentence;
};

type LegalNotice = {
  editor: EditorIdentity;
  publicationDirector: LegalSection;
  host: LinkedSection;
  intellectualProperty: LegalSection;
  personalData: LinkedSection;
  outboundLinks: LegalSection;
};

export const LEGAL_NOTICE: LegalNotice = {
  editor: {
    heading: "Éditeur du site",
    fields: [
      { term: "Nom commercial", value: editor.tradeName },
      { term: "Exploitant", value: editor.legalName },
      { term: "Statut", value: editor.legalStatus },
      { term: "SIRET", value: editor.siret },
      { term: "Adresse", value: formatAddress(editor.address) },
      { term: "TVA", value: fiscal.vatStatus },
    ],
    emailTerm: "E-mail",
  },
  publicationDirector: {
    heading: "Directeur de la publication",
    blocks: [
      { text: `${editor.publicationDirector}, en qualité d'exploitant du site.` },
    ],
  },
  host: {
    heading: "Hébergeur",
    blocks: [],
    sentence: {
      lead: `${host.name}, ${formatAddress(host.address)}. `,
      link: { href: host.url, label: new URL(host.url).host },
    },
  },
  intellectualProperty: {
    heading: "Propriété intellectuelle",
    blocks: [
      {
        text: "L'ensemble des contenus du site — textes, visuels, mise en page et code — est la propriété de l'éditeur, sauf mention contraire. Les marques, logos et réalisations cités appartiennent à leurs propriétaires respectifs et ne sont mentionnés qu'à titre informatif.",
      },
    ],
  },
  personalData: {
    heading: "Données personnelles et cookies",
    blocks: [
      {
        text: "Ce site est statique : il ne dépose aucun cookie, n'utilise aucun traceur ni outil de mesure d'audience, et ne collecte aucune donnée personnelle du seul fait de sa consultation. La seule prise de contact possible se fait par e-mail ; l'échange qui en résulte n'est conservé que le temps nécessaire pour y répondre.",
      },
    ],
    sentence: {
      lead: "Conformément au règlement général sur la protection des données, vous disposez d'un droit d'accès, de rectification, d'effacement et d'opposition sur les données vous concernant, exerçable par e-mail à ",
      link: { href: `mailto:${editor.email}`, label: editor.email },
      trail: ". Vous disposez également d'un droit de réclamation auprès de la Commission nationale de l'informatique et des libertés (CNIL).",
    },
  },
  outboundLinks: {
    heading: "Liens sortants",
    blocks: [
      {
        text: "Le site peut comporter des liens vers des sites tiers. L'éditeur n'exerce aucun contrôle sur leur contenu et ne saurait être tenu responsable des informations, produits ou services qui y sont proposés.",
      },
    ],
  },
};

type Terms = {
  sections: readonly LegalSection[];
  /** ISO "YYYY-MM-DD" literal, machine-readable half of the pair the label spells out in French. */
  lastUpdatedIso: string;
  lastUpdatedLabel: string;
};

export const TERMS: Terms = {
  sections: [
    {
      heading: "Objet et champ d'application",
      blocks: [
        {
          text: `Les présentes conditions générales régissent toute prestation de services proposée par ${editor.tradeName} (${editor.legalName}, ${editor.legalStatus}) à ses clients, professionnels ou particuliers. Elles s'appliquent à défaut de stipulation contraire. En cas de divergence, le devis ou le contrat signé avec le client prévaut sur les présentes conditions.`,
        },
      ],
    },
    {
      heading: "Prestations",
      blocks: [
        {
          text: `${editor.tradeName} conçoit et développe des sites et applications web, des applications .NET, ainsi que des jeux et outils Unity. Selon le projet, la prestation couvre tout ou partie du cadrage, de la direction graphique, du développement, de la mise en ligne, de la formation et de la maintenance.`,
        },
      ],
    },
    {
      heading: "Devis et commande",
      blocks: [
        {
          text: "Chaque prestation fait l'objet d'un devis préalable détaillant son périmètre, ses livrables et son prix. Le devis est établi à prix ferme et forfaitaire et reste valable 90 jours à compter de son émission. La commande est formée par l'acceptation écrite du devis par le client.",
        },
      ],
    },
    {
      heading: "Prix et règlement",
      blocks: [
        {
          text: `Les prestations sont facturées sur une base de ${fiscal.dailyRate} € par jour d'intervention, à prix ferme et forfaitaire tel qu'indiqué au devis. ${fiscal.vatStatus}, les montants indiqués sont donc nets, sans TVA à ajouter.`,
        },
        {
          text: "Sauf échéancier particulier prévu au devis, le règlement s'organise habituellement en trois jalons :",
          items: [
            "un acompte à la validation de la structure du projet ;",
            "un acompte à la mise en ligne ;",
            "le solde à la livraison finale.",
          ],
        },
        {
          text: "Les factures sont payables à 30 jours à réception. Tout retard de paiement entraîne l'application de pénalités calculées au taux d'intérêt de la Banque centrale européenne majoré de 10 points, ainsi qu'une indemnité forfaitaire de recouvrement de 40 €, conformément à l'article L. 441-10 du code de commerce.",
        },
      ],
    },
    {
      heading: "Déroulement et obligations du client",
      blocks: [
        {
          text: "La prestation avance par itérations livrables, accessibles sur un environnement de recette dédié. Le client fournit les contenus nécessaires au projet, désigne un interlocuteur unique et valide chaque livrable dans les délais convenus. À défaut de validation dans ces délais, le calendrier du projet est décalé d'autant, sans que cela n'engage la responsabilité du prestataire.",
        },
      ],
    },
    {
      heading: "Propriété intellectuelle et réversibilité",
      blocks: [
        {
          text: "Le code source et les livrables spécifiques réalisés dans le cadre de la prestation sont cédés au client au paiement intégral du prix convenu. Les prestations reposent sur des technologies libres et open source, sans dépendance propriétaire, garantissant au client une réversibilité totale. Sauf demande contraire écrite du client, le prestataire se réserve le droit de citer la réalisation à titre de référence dans ses échanges commerciaux.",
        },
      ],
    },
    {
      heading: "Garantie",
      blocks: [
        {
          text: "Une garantie de parfait achèvement de 3 mois court à compter de la mise en ligne. Elle couvre la correction des anomalies imputables à la prestation livrée, à l'exclusion de toute évolution ou nouvelle fonctionnalité.",
        },
      ],
    },
    {
      heading: "Maintenance",
      blocks: [
        {
          text: "Au-delà de la garantie, la maintenance fait l'objet d'un forfait annuel distinct. Les engagements de délais associés sont les suivants :",
          items: [
            "prise en compte d'une demande sous 4 heures ouvrées ;",
            "correction sous 48 heures pour une anomalie critique ;",
            "correction sous 5 jours ouvrés pour une anomalie non bloquante.",
          ],
        },
      ],
    },
    {
      heading: "Données personnelles",
      blocks: [
        {
          text: "Lorsque l'exécution de la prestation implique un traitement de données personnelles pour le compte du client, le prestataire intervient en qualité de sous-traitant au sens de l'article 28 du règlement général sur la protection des données. Les modalités de ce traitement sont précisées dans des clauses contractuelles dédiées, annexées au devis ou au contrat concerné.",
        },
      ],
    },
    {
      heading: "Responsabilité",
      blocks: [
        {
          text: "Le prestataire est tenu à une obligation de moyens. Sa responsabilité, en cas de faute prouvée, est limitée au montant de la prestation concernée et exclut tout dommage indirect. Aucune des parties ne peut être tenue responsable d'un manquement résultant d'un cas de force majeure.",
        },
      ],
    },
    {
      heading: "Client consommateur",
      blocks: [
        {
          text: "Lorsque le client contracte en dehors de toute activité professionnelle, il dispose d'un droit de rétractation de 14 jours pour tout contrat conclu à distance ou hors établissement, sauf s'il a expressément renoncé à ce droit pour permettre une exécution de la prestation avant l'expiration de ce délai. Il peut recourir gratuitement à un médiateur de la consommation ainsi qu'à la plateforme européenne de règlement en ligne des litiges en cas de différend non résolu directement avec le prestataire.",
        },
      ],
    },
    {
      heading: "Droit applicable et litiges",
      blocks: [
        {
          text: "Les présentes conditions sont soumises au droit français. En cas de différend, les parties recherchent d'abord une solution amiable. À défaut d'accord, les juridictions françaises compétentes sont seules saisies.",
        },
      ],
    },
  ],
  lastUpdatedIso: "2026-08-17",
  lastUpdatedLabel: "Dernière mise à jour : 17 août 2026.",
};
