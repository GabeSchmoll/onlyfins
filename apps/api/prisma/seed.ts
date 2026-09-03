// Seeds the Species table with 60 curated Michigan fish — the v1 Fishdex.
// Run with: npx prisma db seed   (wired up in prisma.config.ts)
// Idempotent: upserts by scientificName, so re-running never duplicates.
// Audited 2026-07-06 against Michigan DNR species lists; descriptions are
// field-guide factual (the playful voice lives in UI copy, not dex entries).
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

type SeedSpecies = {
  commonName: string;
  scientificName: string;
  habitat: string;
  description?: string;
};

const michiganSpecies: SeedSpecies[] = [
  // --- Black bass & sunfish ---
  { commonName: "Largemouth Bass", scientificName: "Micropterus salmoides", habitat: "Weedy inland lakes, ponds, slow rivers", description: "Michigan's most popular warmwater gamefish. The jaw extends past the eye — the giveaway vs. smallmouth. Ambushes prey from weeds and cover." },
  { commonName: "Smallmouth Bass", scientificName: "Micropterus dolomieu", habitat: "Rocky lakes, rivers, Great Lakes shorelines", description: "Bronze body, red eyes, jaw stops below the eye. Pound for pound one of the hardest fighters in freshwater; famous for jumping when hooked." },
  { commonName: "Rock Bass", scientificName: "Ambloplites rupestris", habitat: "Rocky lake shorelines and streams", description: "Red eyes and rows of dark spots along the flanks. Aggressive striker that hits almost anything near rocks." },
  { commonName: "Bluegill", scientificName: "Lepomis macrochirus", habitat: "Weedy lakes and ponds", description: "Tiny mouth, solid black ear flap, faint vertical bars. The most-caught fish in Michigan and the classic first catch." },
  { commonName: "Pumpkinseed", scientificName: "Lepomis gibbosus", habitat: "Shallow weedy lakes and ponds", description: "One of the most colorful natives: turquoise cheek streaks and a bright red-orange tip on the ear flap." },
  { commonName: "Green Sunfish", scientificName: "Lepomis cyanellus", habitat: "Ponds, creeks, warm shallow water", description: "Big mouth for a sunfish, blue-green facial lines, yellow fin edges. Thrives in water too rough for other sunfish." },
  { commonName: "Warmouth", scientificName: "Lepomis gulosus", habitat: "Vegetated lakes and sluggish streams", description: "Mottled brown with red eyes and dark cheek streaks. An uncommon, secretive sunfish of southern Michigan backwaters." },
  { commonName: "Redear Sunfish", scientificName: "Lepomis microlophus", habitat: "Southern Michigan lakes; stocked, expanding", description: "The 'shellcracker' — thick throat teeth crush snails and mussels. Stocked partly because it eats invasive quagga mussels. Red-edged ear flap." },
  { commonName: "Northern Longear Sunfish", scientificName: "Lepomis peltastes", habitat: "Clear streams and lakes, southern Michigan", description: "Small but spectacular: orange belly, turquoise speckles, long white-edged ear flap. Michigan's own longear species." },
  { commonName: "Black Crappie", scientificName: "Pomoxis nigromaculatus", habitat: "Clear weedy lakes, submerged timber", description: "Speckled all over with 7–8 dorsal spines. Schools around brush and timber; soft 'papermouth' lips tear easily." },
  { commonName: "White Crappie", scientificName: "Pomoxis annularis", habitat: "Turbid lakes and river backwaters", description: "Faint vertical bars instead of speckles, 6 dorsal spines. Handles murky water better than its black cousin." },

  // --- Perch & walleye family ---
  { commonName: "Walleye", scientificName: "Sander vitreus", habitat: "Large lakes and rivers, low light feeder", description: "Reflective marble eyes see in the dark; feeds at dawn, dusk, and night. White tail tip. Michigan's premier table fish." },
  { commonName: "Sauger", scientificName: "Sander canadensis", habitat: "Large turbid rivers and lakes", description: "The walleye's smaller river cousin: spotted dorsal fin, blotchy flanks, no white tail tip." },
  { commonName: "Yellow Perch", scientificName: "Perca flavescens", habitat: "Lakes and Great Lakes bays, schools near bottom", description: "Golden flanks with dark vertical bars. Travels in schools — find one and you've found fifty. The Great Lakes fish fry standard." },

  // --- Pike family ---
  { commonName: "Northern Pike", scientificName: "Esox lucius", habitat: "Weedy bays and slow rivers, ambush predator", description: "Duckbill snout and light bean-shaped spots on a dark body. Lies motionless in weeds, then strikes like a spring trap." },
  { commonName: "Muskellunge", scientificName: "Esox masquinongy", habitat: "Large clear lakes and rivers", description: "The fish of 10,000 casts. Dark markings on a light body — the reverse of a pike. Michigan's apex freshwater predator." },
  { commonName: "Tiger Muskellunge", scientificName: "Esox masquinongy × lucius", habitat: "Waters shared by pike and musky; formerly stocked", description: "Sterile pike × musky hybrid with bold, unbroken tiger bars. Occurs naturally where parents overlap; grows fast, fights hard." },
  { commonName: "Chain Pickerel", scientificName: "Esox niger", habitat: "Vegetated lakes and streams", description: "Chain-link pattern on green flanks. A mid-sized esocid that hits lures meant for bass." },
  { commonName: "Grass Pickerel", scientificName: "Esox americanus vermiculatus", habitat: "Shallow weedy creeks and backwaters", description: "The smallest member of the pike family — rarely over 12 inches. A miniature ambush predator most anglers never notice." },

  // --- Trout & salmon ---
  { commonName: "Chinook Salmon", scientificName: "Oncorhynchus tshawytscha", habitat: "Great Lakes; fall river runs", description: "The 'king' — largest Great Lakes salmon, 20+ pounds. Black gums and spots on both tail lobes. Epic fall river runs." },
  { commonName: "Coho Salmon", scientificName: "Oncorhynchus kisutch", habitat: "Great Lakes; fall river runs", description: "Silver sides, spots on the upper tail lobe only, white gums with a black tongue. Acrobatic and aggressive in the fall." },
  { commonName: "Pink Salmon", scientificName: "Oncorhynchus gorbuscha", habitat: "Great Lakes tributaries, odd-year runs", description: "The smallest salmon, running rivers in odd-numbered years. Spawning males grow a dramatic humped back." },
  { commonName: "Atlantic Salmon", scientificName: "Salmo salar", habitat: "St. Marys River, Lake Huron", description: "The leaper. X-shaped black spots, no spots on the tail. Michigan's St. Marys River hosts a rare inland fishery." },
  { commonName: "Rainbow Trout (Steelhead)", scientificName: "Oncorhynchus mykiss", habitat: "Great Lakes and tributaries; lake-run = steelhead", description: "Pink lateral stripe and a fully spotted tail. The lake-run form — steelhead — is Michigan's iconic winter and spring river fish." },
  { commonName: "Brown Trout", scientificName: "Salmo trutta", habitat: "Cold streams and Great Lakes shorelines", description: "Buttery gold with red and black halo spots. The wariest trout in the stream — and the biggest browns hunt at night." },
  { commonName: "Brook Trout", scientificName: "Salvelinus fontinalis", habitat: "Cold headwater streams", description: "Michigan's state fish. Worm-like markings on the back, white-edged orange fins. Only lives where the water runs cold and clean." },
  { commonName: "Lake Trout", scientificName: "Salvelinus namaycush", habitat: "Deep cold Great Lakes waters", description: "Light spots on a dark body and a deeply forked tail. Slow-growing native that can live for decades in deep, cold water." },
  { commonName: "Splake", scientificName: "Salvelinus fontinalis × namaycush", habitat: "Stocked lakes", description: "Hatchery hybrid of brook and lake trout — intermediate tail fork, faster growth than either parent. Stocked, not wild." },

  // --- Whitefish & relatives ---
  { commonName: "Lake Whitefish", scientificName: "Coregonus clupeaformis", habitat: "Deep cold Great Lakes waters", description: "Small down-turned mouth, deep silver body. Backbone of the Great Lakes commercial fishery and a growing winter jig fishery." },
  { commonName: "Cisco (Lake Herring)", scientificName: "Coregonus artedi", habitat: "Deep cold inland lakes and Great Lakes", description: "Silvery plankton-feeder with a terminal mouth. A cold-water native that tastes like the north." },
  { commonName: "Round Whitefish (Menominee)", scientificName: "Prosopium cylindraceum", habitat: "Cold northern Great Lakes shallows", description: "Slender, round-bodied whitefish of northern shorelines. Small mouth, subtle bite, underrated on the table." },
  { commonName: "Rainbow Smelt", scientificName: "Osmerus mordax", habitat: "Great Lakes; spring dip-net runs", description: "Small, iridescent, and toothy. Famous for nighttime spring dip-netting runs up Great Lakes tributaries." },

  // --- Catfish & bullheads ---
  { commonName: "Channel Catfish", scientificName: "Ictalurus punctatus", habitat: "Rivers and warm lakes", description: "Deeply forked tail; young fish wear scattered spots. Hunts by taste — its whole body is covered in taste buds." },
  { commonName: "Flathead Catfish", scientificName: "Pylodictis olivaris", habitat: "Large warm rivers, deep holes", description: "Flat head, protruding lower jaw, and a live-fish diet. Michigan's biggest cats come from deep river holes." },
  { commonName: "Black Bullhead", scientificName: "Ameiurus melas", habitat: "Ponds and slow streams, tolerant of murky water", description: "Dark chin barbels and a squared tail. Survives in water too warm and murky for nearly everything else." },
  { commonName: "Brown Bullhead", scientificName: "Ameiurus nebulosus", habitat: "Weedy lakes and slow rivers", description: "Mottled brown with saw-toothed pectoral spines. The classic nightcrawler-and-lantern fish." },
  { commonName: "Yellow Bullhead", scientificName: "Ameiurus natalis", habitat: "Clear weedy lakes and streams", description: "White-to-yellow chin barbels and a rounded tail set it apart from its darker cousins. Prefers cleaner water." },
  { commonName: "Stonecat", scientificName: "Noturus flavus", habitat: "Rocky riffles in rivers", description: "A small madtom that hides under riffle rocks. Handle carefully — its pectoral spines deliver a bee-sting jab." },

  // --- Temperate bass ---
  { commonName: "White Bass", scientificName: "Morone chrysops", habitat: "Great Lakes bays and rivers; spring runs", description: "Silver with thin dark stripes. Schools blitz baitfish at the surface; spring river runs can be a fish every cast." },
  { commonName: "White Perch", scientificName: "Morone americana", habitat: "Great Lakes bays (invasive)", description: "An invasive Morone with no stripes. Competes with natives — but bites readily and fries up fine." },

  // --- Everything else worth catching ---
  { commonName: "Freshwater Drum", scientificName: "Aplodinotus grunniens", habitat: "Great Lakes bays and large rivers", description: "Grunts audibly using muscles against its swim bladder. Ear bones ('lucky stones') were traded by Native peoples for centuries." },
  { commonName: "Common Carp", scientificName: "Cyprinus carpio", habitat: "Warm shallow lakes and rivers", description: "Introduced in the 1800s; two barbels and a rubbery extendable mouth. Screaming runs have earned it the nickname 'golden bonefish.'" },
  { commonName: "Bigmouth Buffalo", scientificName: "Ictiobus cyprinellus", habitat: "Southern Michigan rivers and shallow lakes", description: "A native sucker often mistaken for carp — but no barbels. One of the longest-lived freshwater fish: individuals over 100 years old are documented." },
  { commonName: "Bowfin (Dogfish)", scientificName: "Amia calva", habitat: "Weedy backwaters", description: "A living fossil that gulps air to survive stagnant water. Long ribbon dorsal fin; males show a tail eye-spot. Fights filthy." },
  { commonName: "Longnose Gar", scientificName: "Lepisosteus osseus", habitat: "Warm weedy lakes and slow rivers", description: "Needle snout full of teeth, armor of diamond-shaped ganoid scales. Basks at the surface like a floating stick." },
  { commonName: "Lake Sturgeon", scientificName: "Acipenser fulvescens", habitat: "Large lakes and rivers; mostly catch-and-release", description: "Michigan's ancient giant — armored plates, vacuum mouth, 100+ pounds and 100+ years possible. Heavily protected; an encounter is a privilege." },
  { commonName: "Burbot", scientificName: "Lota lota", habitat: "Deep cold lakes", description: "The only freshwater cod: one chin barbel, eel-like body. Spawns under the ice in the dead of winter." },
  { commonName: "White Sucker", scientificName: "Catostomus commersonii", habitat: "Streams and lakes; spring runs", description: "Fleshy down-turned lips vacuum the bottom. Spring gravel runs once fed entire Michigan towns." },
  { commonName: "Shorthead Redhorse", scientificName: "Moxostoma macrolepidotum", habitat: "Clean rivers with gravel bottoms", description: "Brick-red tail and a short, blunt head. Like all redhorse, it's a sign of clean water." },
  { commonName: "Silver Redhorse", scientificName: "Moxostoma anisurum", habitat: "Large rivers, deeper pools", description: "The plainest redhorse: silver flanks, slate-gray tail. Holds in deeper, slower pools than its cousins." },
  { commonName: "Golden Redhorse", scientificName: "Moxostoma erythrurum", habitat: "Gravel-bottomed rivers and streams", description: "Golden flanks with a gray tail. The most commonly caught redhorse in Michigan's clean rivers." },
  { commonName: "Quillback", scientificName: "Carpiodes cyprinus", habitat: "Large rivers and lake bays", description: "First dorsal ray stretches into a long 'quill.' A silvery carpsucker that demands finesse to hook." },
  { commonName: "Mooneye", scientificName: "Hiodon tergisus", habitat: "Large clear rivers", description: "Huge reflective eye built for feeding at dusk. A silver surface-feeder that takes flies like a trout." },
  { commonName: "Gizzard Shad", scientificName: "Dorosoma cepedianum", habitat: "Warm lakes and rivers, open water schools", description: "Deep silver body with a whip-like final dorsal ray. The forage base that feeds everything bigger than it." },
  { commonName: "Creek Chub", scientificName: "Semotilus atromaculatus", habitat: "Small creeks and streams statewide", description: "The classic first fish from every Michigan creek. Black spot at the dorsal fin base; spawning males grow head tubercles." },

  // --- Invasives you'll meet anyway ---
  { commonName: "Round Goby", scientificName: "Neogobius melanostomus", habitat: "Rocky Great Lakes bottoms (invasive)", description: "Invasive bait thief with fused pelvic fins forming a suction disc. If you fish the Great Lakes bottom, you WILL catch one." },
  { commonName: "Ruffe", scientificName: "Gymnocephalus cernua", habitat: "Lake Superior harbors (invasive)", description: "A spiny invasive perch relative from Europe, established in Lake Superior harbors." },
  { commonName: "Sea Lamprey", scientificName: "Petromyzon marinus", habitat: "Great Lakes (invasive parasite)", description: "Parasitic invader with a suction-disc mouth ringed in teeth. The reason the Great Lakes run a permanent control program." },
];

async function main() {
  console.log(`Seeding ${michiganSpecies.length} Michigan species...`);
  for (const s of michiganSpecies) {
    await prisma.species.upsert({
      where: { scientificName: s.scientificName },
      update: { commonName: s.commonName, habitat: s.habitat, description: s.description },
      create: { ...s, region: "michigan" },
    });
  }
  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
