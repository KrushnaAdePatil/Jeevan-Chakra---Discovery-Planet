import type { SeedCategory } from "../../lib/seed-types";

export const CATEGORIES: SeedCategory[] = [
  {
    slug: "plants",
    name: "Plants & Trees",
    marathiName: "वनस्पती",
    tagline: "The green lungs of the planet",
    description:
      "From 3,000-year-old giant sequoias to carnivorous flytraps — the silent kingdom that feeds and breathes for all of us.",
    icon: "trees",
    image:
      "https://images.pexels.com/photos/39282980/pexels-photo-39282980.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    estSpecies: "≈ 390,000 known species",
    order: 1,
  },
  {
    slug: "flowers",
    name: "Flowers",
    marathiName: "फुले",
    tagline: "Nature's most beautiful seduction",
    description:
      "Sacred lotuses, corpse flowers and alpine blooms — the reproductive art of the plant world, painted for pollinators.",
    icon: "flower",
    image:
      "https://images.pexels.com/photos/33059564/pexels-photo-33059564.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    estSpecies: "≈ 369,000 flowering plants",
    order: 2,
  },
  {
    slug: "insects",
    name: "Insects",
    marathiName: "कीटक",
    tagline: "The small things that run the world",
    description:
      "Bees, ants, beetles and mantis — more than half of all described life on Earth walks on six legs.",
    icon: "bug",
    image:
      "https://images.pexels.com/photos/18062261/pexels-photo-18062261.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    estSpecies: "≈ 1,000,000+ described species",
    order: 3,
  },
  {
    slug: "butterflies",
    name: "Butterflies & Moths",
    marathiName: "फुलपाखरे",
    tagline: "Flying flowers of the animal kingdom",
    description:
      "Migrating monarchs, glowing morphos and hand-sized Atlas moths — metamorphosis made visible.",
    icon: "sparkles",
    image:
      "https://images.pexels.com/photos/28126296/pexels-photo-28126296.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    estSpecies: "≈ 180,000 species worldwide",
    order: 4,
  },
  {
    slug: "mammals",
    name: "Mammals",
    marathiName: "सस्तन प्राणी",
    tagline: "From field mice to blue whales",
    description:
      "Big cats, great apes, elephants and whales — warm-blooded wanderers of every continent and ocean.",
    icon: "paw",
    image:
      "https://images.pexels.com/photos/36530920/pexels-photo-36530920.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    estSpecies: "≈ 6,400 living species",
    order: 5,
  },
  {
    slug: "reptiles",
    name: "Reptiles",
    marathiName: "सरपटणारे प्राणी",
    tagline: "Ancient blood, armored skin",
    description:
      "Cobras, crocodiles and sea turtles — survivors of a lineage older than the dinosaurs themselves.",
    icon: "turtle",
    image:
      "https://images.pexels.com/photos/33243844/pexels-photo-33243844.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    estSpecies: "≈ 12,000 living species",
    order: 6,
  },
  {
    slug: "amphibians",
    name: "Amphibians",
    marathiName: "उभयचर प्राणी",
    tagline: "Born in water, raised on land",
    description:
      "Poison dart frogs, axolotls and salamanders — Earth's most sensitive environmental barometers.",
    icon: "droplets",
    image:
      "https://images.pexels.com/photos/35449064/pexels-photo-35449064.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    estSpecies: "≈ 8,700 living species",
    order: 7,
  },
  {
    slug: "fishes",
    name: "Fishes",
    marathiName: "मासे",
    tagline: "The first vertebrates",
    description:
      "Whale sharks, reef dwellers and river giants — 500 million years of evolution beneath the surface.",
    icon: "fish",
    image:
      "https://images.pexels.com/photos/12829679/pexels-photo-12829679.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    estSpecies: "≈ 36,000 living species",
    order: 8,
  },
  {
    slug: "birds",
    name: "Birds",
    marathiName: "पक्षी",
    tagline: "Dinosaurs that learned to sing",
    description:
      "Peacocks, eagles, penguins and hummingbirds — feathered descendants of theropod dinosaurs, masters of the sky.",
    icon: "bird",
    image:
      "https://images.pexels.com/photos/16907861/pexels-photo-16907861.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    estSpecies: "≈ 11,000 living species",
    order: 9,
  },
  {
    slug: "marine-life",
    name: "Marine Life",
    marathiName: "सागरी जीव",
    tagline: "The invertebrate ocean",
    description:
      "Octopuses, jellyfish, corals and sea horses — the strange and luminous majority of ocean life.",
    icon: "shell",
    image:
      "https://images.pexels.com/photos/34229718/pexels-photo-34229718.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    estSpecies: "≈ 240,000 catalogued species",
    order: 10,
  },
  {
    slug: "arachnids",
    name: "Arachnids",
    marathiName: "अष्टपाद",
    tagline: "Eight legs, endless patience",
    description:
      "Tarantulas, scorpions and harvestmen — Earth's most misunderstood hunters, older than the continents' current shapes.",
    icon: "spider",
    image:
      "https://images.pexels.com/photos/35022900/pexels-photo-35022900.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    estSpecies: "≈ 112,000 species",
    order: 11,
  },
  {
    slug: "worms",
    name: "Worms",
    marathiName: "जंत",
    tagline: "The unseen engineers beneath our feet",
    description:
      "Earthworms, leeches and marine polychaetes — the quiet tillers of soil and shapers of seafloors.",
    icon: "worm",
    image:
      "https://images.pexels.com/photos/4386496/pexels-photo-4386496.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    estSpecies: "Thousands described — millions estimated",
    order: 12,
  },
  {
    slug: "microorganisms",
    name: "Microorganisms",
    marathiName: "सूक्ष्मजीव",
    tagline: "Life's invisible majority",
    description:
      "Bacteria, amoebae and protozoa — the ancient, invisible kingdoms that built the biosphere and still run it.",
    icon: "microscope",
    image:
      "https://images.pexels.com/photos/33723472/pexels-photo-33723472.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    estSpecies: "Beyond counting — trillions of cells per human",
    order: 13,
  },
  {
    slug: "fungi",
    name: "Fungi",
    marathiName: "बुरशी",
    tagline: "The great recyclers",
    description:
      "Mushrooms, molds and mycorrhizal networks — neither plant nor animal, but the web that joins them all.",
    icon: "clover",
    image:
      "https://images.pexels.com/photos/34578718/pexels-photo-34578718.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    estSpecies: "≈ 155,000 described — 3.8 M estimated",
    order: 14,
  },
  {
    slug: "extinct",
    name: "Extinct Species",
    marathiName: "नामशेष प्रजाती",
    tagline: "Echoes of vanished worlds",
    description:
      "Tyrannosaurs, mammoths and dodos — memorials to the 99.9% of all species that have ever lived and are now gone.",
    icon: "ghost",
    image: "/images/extinct/trex.jpg",
    estSpecies: "≈ 5 billion species lost to time",
    order: 15,
  },
];
