// Builds the FW Pest Pros static site into ./site
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'site');
const SITE = 'https://fwpestpros.com';
const EMAIL = 'paul@fwpestpros.com';
const companies = JSON.parse(fs.readFileSync(path.join(__dirname, 'companies.json'), 'utf8')).sort((a, b) => a.name.localeCompare(b.name));
const cities = JSON.parse(fs.readFileSync(path.join(__dirname, 'cities.json'), 'utf8'));
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Which listed companies serve a city, from each company's own stated details (see the city pages below).
function cityCos(city) {
  const named = new RegExp('(^|[^A-Za-z])' + (city.name === 'Richland Hills' ? '(?<!North )' : '') + reEsc(city.name) + '([^A-Za-z]|$)');
  const based = companies.filter(c => c.city === city.name);
  const rest = companies.filter(c => c.city !== city.name);
  const byName = rest.filter(c => named.test(c.areas));
  const county = rest.filter(c => !byName.includes(c) && /Tarrant/.test(c.areas));
  return {based, named: byName, county};
}
// City slugs each company appears under, using the same rule as the city pages.
const coCities = Object.fromEntries(companies.map(c => [c.slug, []]));
for (const city of cities) { const g = cityCos(city); for (const c of [...g.based, ...g.named, ...g.county]) coCities[c.slug].push(city.slug); }
const citySlug = Object.fromEntries(cities.map(c => [c.name, c.slug]));
const PEST_LABELS = {termites:'Termites', rodents:'Rodents', 'bed-bugs':'Bed bugs', mosquitoes:'Mosquitoes', ants:'Ants', roaches:'Roaches', 'scorpions-spiders':'Scorpions and spiders', wildlife:'Wildlife'};
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const telHref = p => 'tel:+1' + p.replace(/\D/g,'').replace(/^1/,'');
const tagList = c => c.pests.length ? c.pests.map(t=>`<li>${PEST_LABELS[t]}</li>`).join('') : '<li>General pest control</li>';
// Small stable hash, so ties in "Similar companies" vary by page instead of always going A to Z.
const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const googleReviews = c => 'https://www.google.com/search?q=' + encodeURIComponent(c.name + ' ' + c.city + ' TX reviews');

const pests = [
 {slug:'termites', name:'Termites', hint:'Mud tubes, discarded wings', intro:'Termites eat wood from the inside, so damage often goes unnoticed for a long time. North Texas homes mostly deal with subterranean termites, which live in the soil and travel up into the house.', signs:['Pencil-width mud tubes on your foundation, slab or walls','Small discarded wings near windows and doors, often after a spring swarm','Wood that sounds hollow when you tap it','Doors or windows that suddenly stick'], when:'Call for an inspection as soon as you see mud tubes or a swarm indoors. Termite work is usually not an emergency, but damage keeps adding up until it is treated.', ask:['Will you do a full inspection first, and is it free?','Do you recommend a liquid barrier or a bait system for my home, and why?','Is there a warranty, and what does renewal cost each year?','Are you licensed with the Texas Department of Agriculture?']},
 {slug:'rodents', name:'Rodents', hint:'Droppings, scratching at night', intro:'Mice and rats move indoors looking for food, water and shelter, especially when the weather turns. They can chew wiring and insulation, so it pays to act early.', signs:['Droppings in cabinets, drawers, the garage or the attic','Scratching or scurrying in walls or ceilings at night','Gnaw marks on food packaging, wood or wires','Greasy rub marks along walls and baseboards'], when:'Call soon if you hear activity in walls or find droppings in more than one place. Rodent numbers grow quickly.', ask:['Will you seal the entry points, or only trap?','Do you use traps, bait, or both, and is it safe around my pets?','How many follow-up visits are included?','Do you clean up droppings or damaged insulation?']},
 {slug:'bed-bugs', name:'Bed bugs', hint:'Bites in a line, spots on sheets', intro:'Bed bugs hide in mattress seams, furniture and cracks near where people sleep. They travel in luggage and used furniture, and they are hard to get rid of without a plan.', signs:['Itchy bites, often in a line or cluster, after sleeping','Small rust-colored or dark spots on sheets and mattress seams','Tiny brown bugs or pale eggs in mattress seams or furniture joints','A musty smell in heavily affected rooms'], when:'Call as soon as you confirm a bug. Bed bugs spread from room to room, and early treatment is usually cheaper.', ask:['Do you use heat treatment, chemical treatment, or both?','How many visits does it take, and is a follow-up inspection included?','What do I need to do to prepare my home?','Do you guarantee the result for a set period?']},
 {slug:'mosquitoes', name:'Mosquitoes', hint:'Standing water, bites at dusk', intro:'Mosquitoes breed in standing water, and Fort Worth summers give them a long season. A yard treatment plan can make your outdoor space usable again.', signs:['Lots of bites around dawn and dusk','Standing water in gutters, buckets, plant saucers or low spots in the yard','Shady, damp areas where mosquitoes rest during the day'], when:'Call before peak season or once bites make your yard hard to use. Most plans run on a regular schedule through the warm months.', ask:['How often do you treat, and for how many months?','Do you also look for and remove standing water?','Is the treatment safe for kids and pets once dry?','Can I cancel or pause the plan?']},
 {slug:'ants', name:'Ants', hint:'Fire ant mounds, kitchen trails', intro:'Texas homes see several kinds of ants, from fire ants in the yard to small ants trailing into kitchens. The right treatment depends on the type.', signs:['Fire ant mounds in the lawn or along sidewalks','Trails of small ants along counters, floors or windowsills','Fine sawdust near wood, which can point to carpenter ants'], when:'Call if trails keep coming back after you clean, or if fire ant mounds are near where kids and pets play.', ask:['Which type of ant do you think this is?','Do you treat inside, outside, or both?','How long until I see results?','Is a follow-up visit included?']},
 {slug:'roaches', name:'Roaches', hint:'Droppings, seen at night', intro:'Roaches hide in warm, damp spots like kitchens, bathrooms and garages. Seeing one in daylight often means there are many more out of sight.', signs:['Roaches seen at night or in daylight in the kitchen or bathroom','Droppings that look like ground pepper in cabinets and drawers','A musty, oily smell in closed spaces','Egg cases behind appliances or in cabinet corners'], when:'Call if you see roaches regularly or find droppings. Indoor roach problems rarely clear up on their own.', ask:['Which kind of roach is this, and where is it coming from?','Do you use gel bait, spray, or both?','How many visits does it take?','Is it safe to use the kitchen after treatment?']},
 {slug:'scorpions', tag:'scorpions-spiders', form:'Scorpions or spiders', name:'Scorpions', hint:'Seen at night, under rocks', intro:'Fort Worth is scorpion country. Most of the ones found in local homes are striped bark scorpions: small, tan, with two dark stripes down the back. They hunt at night, climb walls well, and slip indoors through gaps under doors, around pipes and through weep holes, especially in hot, dry stretches of summer.', signs:['Scorpions on walls, ceilings, in sinks or bathtubs, usually at night','Scorpions under rocks, landscape stones, firewood, pavers or yard debris','Stings or near misses when putting on shoes, gloves or clothes left on the floor','A UV flashlight (black light) at night makes them glow green, so you can see how many are around the house'], when:'Call if you find more than one or two indoors, or any at all with small children in the home. Scorpions shrug off many common sprays, so control usually means sealing entry points, clearing hiding spots outside and treating on a schedule through the warm months. Anyone stung who has trouble breathing, swelling beyond the sting, or is a small child or older adult should get medical help; Poison Help is 1-800-222-1222.', ask:['Do you seal entry points (door sweeps, weep hole covers, gaps around pipes), or only spray?','How often will you treat, and for which months of the year?','Do you do a night inspection with a black light?','What should I move or clear around the outside of my house?','Is the treatment safe for kids and pets once dry?']},
 {slug:'spiders', tag:'scorpions-spiders', form:'Scorpions or spiders', name:'Spiders', hint:'Webs, recluses in storage', intro:'Most spiders around Fort Worth homes are harmless and even eat other pests. Two local kinds are worth taking seriously: the brown recluse, which hides in closets, boxes and attics, and the black widow, which likes garages, woodpiles and outdoor furniture. Lots of spiders can also mean lots of insects for them to eat.', signs:['Brown spiders with a dark violin-shaped mark on the back, in closets, storage boxes, attics or garages (possible brown recluse)','Shiny black spiders with a red hourglass under the belly, near woodpiles, meter boxes, garages or patio furniture (black widow)','Messy, tangled webs low in corners of the garage or under outdoor furniture','Many webs around porch lights and eaves, a sign of lots of flying insects nearby'], when:'Call if you find brown recluses or black widows inside, or keep finding spiders after cleaning up. Brown recluse control takes time: expect several visits plus sticky traps to check progress. A bite that turns red, swells or blisters over the next day should be seen by a doctor.', ask:['Which kind of spider do you think this is?','How many visits do you expect it will take for brown recluses?','Do you set sticky traps to monitor and check them on later visits?','Will you treat the attic and garage as well as inside the house?','Do you also treat for the insects that draw spiders in?']},
 {slug:'wildlife', form:'Something else', name:'Wildlife', hint:'Noises in the attic, dug-up lawn', intro:'Fort Worth neighborhoods share space with raccoons, opossums, squirrels, armadillos and skunks, especially near creeks, greenbelts and the Trinity River trails. They look for food and a dry, safe place to raise young, and an attic, crawl space or the gap under a deck or slab is exactly that.', signs:['Thumping or scratching in the attic: squirrels are busy around dawn and dusk, raccoons late at night','Torn roof vents, gaps in soffits or chewed fascia boards where an animal got in','Small holes and dug-up patches in the lawn, often from armadillos or skunks digging for grubs','Burrows or fresh dirt under a slab, porch, deck or shed','Knocked-over trash cans, droppings in the attic or a strong smell from one spot'], when:'Call as soon as an animal is living in your attic, walls or under the house. The longer it stays, the more damage to insulation and wiring. Spring is baby season, so a pro should check for young before sealing a hole. Never handle an animal that acts sick or aggressive; keep pets away and call a pro or animal control. Bats need special handling, so ask how a company gets them out without harming them.', ask:['Do you trap, use one-way exclusion doors, or both?','Will you check for babies before sealing entry points?','Do you repair and seal the holes, and is that work covered for a set time?','Where do trapped animals go?','Can you clean up droppings and replace damaged insulation?']},
 {slug:'fleas-ticks', form:'Something else', noList:true, name:'Fleas and ticks', hint:'Itchy pets, bites on ankles', intro:'Fort Worth has a long warm season, so fleas and ticks stay active for much of the year. Fleas ride in on pets or drop off stray cats, opossums and raccoons living under the house. Ticks wait in tall grass, brush and wooded creek areas, and the brown dog tick can set up home indoors.', signs:['Pets scratching, biting at their skin or losing fur around the tail and neck','Tiny dark insects that jump onto ankles, especially on carpets or pet beds','Black specks on pet bedding that turn reddish on a damp paper towel (flea dirt)','Small, itchy bites around ankles and lower legs','Ticks on pets after walks, or crawling up walls, baseboards and curtains indoors'], when:'Treat every pet with your vet first. Call a pro if fleas keep coming back after a few weeks of pet treatment, or if you find ticks inside the house. Flea eggs keep hatching after the first treatment, so most jobs take a follow-up visit. See a doctor if you get a rash or fever after a tick bite.', ask:['Do you treat inside, the yard, or both?','What do I need to do before you come (vacuum, wash bedding, move pets out)?','How many visits will it take, and is a follow-up included?','When can kids and pets go back into treated areas?','Will you check whether wildlife under the house is bringing fleas in?']},
 {slug:'wasps', form:'Something else', noList:true, name:'Wasps', hint:'Nests under eaves, ground holes', intro:'Red wasps and paper wasps are the ones most Fort Worth homeowners meet. They build open, umbrella-shaped paper nests under eaves, porch ceilings, play sets and mailboxes. Yellowjackets nest in holes in the ground or inside walls, and mud daubers build tubes of mud but rarely sting. Wasps are busy from spring through fall, and nests are biggest and most defensive in late summer.', signs:['Wasps flying in and out of the same spot under an eave, soffit, light fixture or deck','Gray, papery nests under overhangs, on play sets or inside grills and mailboxes','A hole in the lawn or a gap in siding with a steady stream of wasps going in and out','Buzzing inside a wall, or wasps showing up indoors near a window','Mud tubes on walls, ceilings or in the garage (mud daubers)'], when:'Call for any nest by a door, walkway or play area, any nest inside a wall or in the ground, or if anyone in the home is allergic to stings. Don\'t plug a hole that wasps use to get into a wall: they can chew through into the house. If someone stung has trouble breathing or swelling of the face or throat, call 911. If the insects are honey bees, ask about a beekeeper who can move them instead.', ask:['Which kind of wasp is this?','Will you remove the nest after treating it?','How do you treat a nest inside a wall or in the ground?','Will you come back if the nest is still active after a few days?','If these turn out to be honey bees, do you move them or refer me to a beekeeper?']},
 {slug:'crickets', form:'Something else', noList:true, name:'Crickets', hint:'Piles by lights, chirping at night', intro:'Late summer into fall, North Texas gets huge swarms of field crickets. They fly toward lights at night and pile up by front doors, garages and storefronts, then slip inside through gaps under doors. Indoors they chirp all night, chew paper and fabric, and leave a bad smell when they die. Cave crickets also hide in damp garages and storage rooms year round.', signs:['Crickets piled up under porch lights, by doors or along the garage at night','Chirping inside the house after dark','Small chewed spots on clothes, rugs, cardboard or paper','Dead crickets and a musty smell in corners, the garage or behind furniture','Humpbacked, long-legged crickets in damp garages, sheds or storage rooms (cave crickets)'], when:'Swarms fade once the weather cools, but if they come back every year it pays to plan ahead. A pro can treat the outside of the house before the late-summer swarm and point out the gaps they use. Turning off outdoor lights at night, using yellow bug bulbs and adding door sweeps helps a lot. Fewer crickets can also mean fewer scorpions, which hunt them.', ask:['Can you treat before the late-summer swarm starts?','Do you treat only outside, or inside too?','Will you point out or seal the gaps they use, like missing door sweeps?','Is the treatment safe for kids and pets once dry?','Does the plan also cover scorpions and spiders that feed on crickets?']},
 {slug:'silverfish', form:'Something else', noList:true, name:'Silverfish', hint:'Damp rooms, chewed paper', intro:'Silverfish are small, silvery, carrot-shaped insects that dart away when a light comes on. They like damp spots such as bathrooms, laundry rooms and under sinks. Their cousin the firebrat likes heat instead, and hot North Texas attics suit it well. Both feed on paper, glue, book bindings, cardboard, wallpaper paste and dry foods.', signs:['Quick, silvery insects in sinks, tubs, cabinets or along baseboards, mostly at night','Small holes, chewed edges or yellow stains on papers, books, photos, wallpaper or boxes','Tiny pepper-like droppings in drawers, bookshelves or stored boxes','Shed skins or silvery scales in storage areas, closets or the attic'], when:'Start with moisture: fix leaks, run the bathroom fan and use a dehumidifier in damp rooms, and keep papers and photos in sealed plastic bins. Call a pro if you keep seeing them in several rooms, or if stored papers in the attic or garage are being damaged.', ask:['Are these silverfish or firebrats, and where are they coming from?','Can you find the moisture or heat source that draws them in?','Will you treat the attic and storage areas as well as the living space?','How many visits will it take, and is a follow-up included?','Is the treatment safe for kids and pets once dry?']},
 {slug:'centipedes', form:'Something else', noList:true, name:'Centipedes', hint:'Many legs, fast, seen at night', intro:'Two centipedes turn up around Fort Worth homes. The house centipede is thin and fast, with very long legs, and hunts insects indoors in bathrooms, laundry rooms and garages. The Texas redheaded centipede is much bigger, with a red head and a dark body, and lives outdoors under rocks, logs and mulch. It can give a painful bite. Centipedes eat other bugs, so seeing a lot of them often means there is plenty for them to eat.', signs:['Fast, many-legged bugs on walls, floors or in tubs and sinks, mostly at night','Centipedes in the garage, laundry room or other damp spots','Large centipedes under landscape stones, firewood, mulch or leaf piles, often after rain','Lots of other bugs around the house, like crickets, roaches or silverfish, which centipedes feed on'], when:'Cut back what draws them: fix leaks, keep mulch, leaves and firewood away from the foundation, and seal gaps under doors. Call a pro if you see them indoors often, or if large outdoor centipedes are around areas where kids and pets play. A bite that swells a lot or causes trouble breathing needs medical care.', ask:['What are they feeding on in or around my house?','Will you treat the outside of the house, inside, or both?','Will you point out or seal the gaps and damp spots that let them in?','Does the plan also cover the bugs they eat, like crickets and roaches?','Is the treatment safe for kids and pets once dry?']}
];
const formPests = [...pests.filter(p=>!p.form).map(p=>({v:p.name,h:p.hint})),{v:'Scorpions or spiders',h:'Seen indoors or outside'},{v:'Something else',h:'Or not sure yet'}];
// City centers for the home page map. Every city in companies.json needs an entry here (the build stops if one is missing).
const CITY_COORDS = {
 'Fort Worth':[32.7555,-97.3308], 'Arlington':[32.7357,-97.1081], 'North Richland Hills':[32.8343,-97.2289],
 'Grand Prairie':[32.7460,-96.9978], 'Southlake':[32.9412,-97.1342], 'Haltom City':[32.7996,-97.2692],
 'Hurst':[32.8235,-97.1706], 'Irving':[32.8140,-96.9489], 'Watauga':[32.8579,-97.2547],
 'Weatherford':[32.7593,-97.7972], 'Euless':[32.8371,-97.0820], 'Carrollton':[32.9756,-96.8900],
 'Frisco':[33.1507,-96.8236], 'Keller':[32.9346,-97.2517], 'Burleson':[32.5421,-97.3208],
 'Crowley':[32.5790,-97.3625], 'Azle':[32.8957,-97.5436], 'Springtown':[32.9657,-97.6834],
 'Grapevine':[32.9343,-97.0781], 'Saginaw':[32.8602,-97.3639], 'Benbrook':[32.6732,-97.4606],
 'White Settlement':[32.7596,-97.4583], 'Mansfield':[32.5632,-97.1417], 'Bedford':[32.8440,-97.1431],
 'Colleyville':[32.8810,-97.1550], 'Richland Hills':[32.8157,-97.2281], 'Lake Worth':[32.8049,-97.4450],
 'Kennedale':[32.6468,-97.2259], 'Everman':[32.6310,-97.2892], 'Forest Hill':[32.6721,-97.2689],
 'Dallas':[32.7767,-96.7970], 'Denton':[33.2148,-97.1331], 'Cleburne':[32.3476,-97.3867],
 'Granbury':[32.4421,-97.7942], 'Mineral Wells':[32.8085,-98.1128], 'Aledo':[32.6960,-97.6022]
};
const cityGroups = Object.entries(companies.reduce((m, c) => ((m[c.city] = m[c.city] || []).push(c), m), {}))
  .map(([city, list]) => {
    if (!CITY_COORDS[city]) throw new Error(`Add map coordinates for "${city}" to CITY_COORDS in build.js`);
    return {city, ll: CITY_COORDS[city], cos: list.map(c => ({n: c.name, s: c.slug})), p: citySlug[city] || ''};
  })
  .sort((a, b) => b.cos.length - a.cos.length || a.city.localeCompare(b.city));

const css = `
:root{--red:#DD151C;--red-dark:#B30F15;--black:#111111;--ink:#161616;--stone:#F5F4F2;--slate:#5C5C5C;--line:#E2DFDB;--tint:#FDECEC;--white:#FFFFFF;--on-dark:#D9D9D9}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important}}
body{font-family:Archivo,system-ui,-apple-system,"Segoe UI",sans-serif;font-size:17px;line-height:1.6;color:var(--ink);background:var(--white);-webkit-font-smoothing:antialiased}
img,svg{display:block;max-width:100%;height:auto}
a{color:var(--red)}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid var(--red);outline-offset:2px}
.on-dark a:focus-visible,.on-dark button:focus-visible{outline-color:var(--white)}
.wrap{max-width:1160px;margin:0 auto;padding:0 24px}
.display{font-stretch:118%;font-weight:800;letter-spacing:-.015em;line-height:1.04}
.skip{position:absolute;left:-999px;top:8px;background:var(--red);color:var(--white);padding:8px 14px;border-radius:8px;z-index:50}
.skip:focus{left:12px}
.site-head{background:var(--white);border-bottom:4px solid var(--red)}
.site-head .wrap{display:flex;align-items:center;justify-content:space-between;min-height:96px;gap:20px}
.brand{display:block;text-decoration:none}
.brand img{height:74px;width:auto}
.site-nav{display:flex;align-items:center;gap:26px}
.nav-links{display:contents}
.site-nav a{color:var(--ink);text-decoration:none;font-size:15px;font-weight:600}
.site-nav a:hover{color:var(--red)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:var(--red);color:var(--white);font:inherit;font-weight:700;font-size:16px;text-decoration:none;padding:13px 22px;border-radius:10px;border:0;cursor:pointer;transition:background .15s}
.btn:hover{background:var(--red-dark)}
.site-nav .btn{color:var(--white);padding:10px 18px;font-size:15px}
.site-nav .btn:hover{color:var(--white)}
.nav-toggle{display:none;font:inherit;font-size:15px;font-weight:700;padding:9px 14px;border-radius:10px;border:1.5px solid var(--line);background:var(--white);color:var(--ink);cursor:pointer}
.nav-toggle:hover{border-color:var(--red)}
.site-head{position:relative}
.btn-dark{background:var(--black);color:var(--white)}
.btn-dark:hover{background:#2a2a2a}
.hero{background:var(--black);color:var(--white);padding:64px 0 80px}
.hero-grid{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:start}
.hero h1{font-size:clamp(42px,5.6vw,70px);margin-bottom:22px;color:var(--white)}
.hero .lead{font-size:20px;color:var(--on-dark);max-width:30em;margin-bottom:30px}
.hero-points{list-style:none;display:grid;gap:10px;color:var(--on-dark);margin-bottom:34px}
.hero-points li{padding-left:28px;position:relative}
.hero-points li::before{content:"";position:absolute;left:0;top:.45em;width:14px;height:8px;border-left:3px solid var(--red);border-bottom:3px solid var(--red);transform:rotate(-45deg)}
.hero-note{font-size:15px;color:#A8A8A8}
.hero-note a{color:var(--white)}
.page-hero{background:var(--black);color:var(--white);padding:56px 0 60px}
.page-hero h1{font-size:clamp(36px,4.6vw,56px);margin-bottom:16px;max-width:16em}
.page-hero p{font-size:19px;color:var(--on-dark);max-width:38em}
.crumbs{font-size:14px;margin-bottom:18px;color:#A8A8A8}
.crumbs a{color:var(--on-dark)}
.quote{background:var(--white);color:var(--ink);border-radius:18px;padding:30px;border-top:6px solid var(--red);box-shadow:0 24px 60px -24px rgba(0,0,0,.7)}
.quote h2{font-size:28px;margin-bottom:4px}
.quote .sub{color:var(--slate);font-size:15px;margin-bottom:20px}
fieldset{border:0;margin:0 0 18px}
legend{font-weight:700;font-size:15px;margin-bottom:10px}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.tile{position:relative}
.tile input{position:absolute;opacity:0;inset:0;width:100%;height:100%;cursor:pointer;margin:0}
.tile span{display:block;border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;line-height:1.3;transition:border-color .15s,background .15s}
.tile b{display:block;font-size:15px}
.tile small{color:var(--slate);font-size:13px}
.tile input:checked+span{border:2px solid var(--red);background:var(--tint);padding:9.5px 11.5px}
.tile input:focus-visible+span{outline:3px solid var(--red);outline-offset:2px}
.tile:hover span{border-color:var(--red)}
label.f{display:block;font-weight:600;font-size:14px;margin-bottom:6px}
.quote input:not([type=radio]),.quote select,.quote textarea,.claim input:not([type=checkbox]),.claim select,.claim textarea{width:100%;font:inherit;font-size:16px;padding:12px 14px;border:1.5px solid var(--line);border-radius:10px;background:var(--white);color:var(--ink);margin-bottom:14px}
.quote textarea,.claim textarea{resize:vertical}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.quote .btn,.claim .btn{width:100%;margin-top:4px}
.consent{font-size:13px;color:var(--slate);margin-top:12px;line-height:1.5}
.hp{position:absolute;left:-9999px}
.band{padding:84px 0}
.band-stone{background:var(--stone)}
.head{max-width:40em;margin-bottom:40px}
.head h2{font-size:clamp(30px,3.6vw,44px);margin-bottom:12px}
.head p{color:var(--slate);font-size:18px}
.pest-list{list-style:none;display:grid;grid-template-columns:1fr 1fr;column-gap:56px;border-top:3px solid var(--red)}
.pest-list li{border-bottom:1px solid var(--line)}
.pest-list a{display:grid;grid-template-columns:1fr auto;align-items:center;gap:16px;padding:22px 0;text-decoration:none;color:var(--ink)}
.pest-list strong{font-stretch:118%;font-weight:800;font-size:28px;letter-spacing:-.01em;display:block;line-height:1.1;margin-bottom:4px}
.pest-list em{font-style:normal;color:var(--slate);font-size:15px}
.pest-list .go{font-size:14px;font-weight:700;color:var(--red);white-space:nowrap}
.pest-list a:hover strong{color:var(--red)}
.steps{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);gap:40px;counter-reset:s}
.steps li{counter-increment:s}
.steps li::before{content:counter(s);display:block;font-stretch:125%;font-weight:800;font-size:64px;line-height:1;color:var(--red);margin-bottom:14px}
.steps h3{font-size:22px;margin-bottom:6px}
.steps p{color:var(--slate)}
.hire{display:grid;grid-template-columns:.9fr 1.1fr;gap:56px;align-items:start}
.hire-pros{width:100%;max-width:400px;margin-top:8px}
.checklist{list-style:none;display:grid;gap:0;background:var(--white);border-radius:14px;border:1px solid var(--line)}
.checklist li{padding:18px 22px 18px 56px;position:relative;border-bottom:1px solid var(--line)}
.checklist li:last-child{border-bottom:0}
.checklist li::before{content:"";position:absolute;left:22px;top:22px;width:18px;height:18px;border:2px solid var(--red);border-radius:5px}
.checklist li::after{content:"";position:absolute;left:27px;top:25px;width:8px;height:5px;border-left:2.5px solid var(--red);border-bottom:2.5px solid var(--red);transform:rotate(-45deg)}
.areas{display:flex;flex-wrap:wrap;gap:8px}
.areas li{list-style:none;background:var(--white);border:1px solid var(--line);border-radius:999px;padding:8px 16px;font-size:15px}
.biz-band{background:var(--red);color:var(--white);padding:64px 0}
.biz-band .wrap{display:grid;grid-template-columns:1.4fr .6fr;gap:40px;align-items:center}
.biz-band h2{font-size:clamp(28px,3.4vw,40px);margin-bottom:10px;color:var(--white)}
.biz-band p{font-size:18px;max-width:34em;color:#FFE3E4}
.biz-band .btn{justify-self:end}
.faq{max-width:780px}
.faq details{border-bottom:1px solid var(--line);padding:20px 0}
.faq details:first-of-type{border-top:3px solid var(--red)}
.faq summary{cursor:pointer;list-style:none;font-weight:700;font-size:19px;display:flex;justify-content:space-between;gap:16px}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";font-size:26px;line-height:1;color:var(--red);font-weight:400}
.faq details[open] summary::after{content:"\\2212"}
.faq details p{margin-top:10px;color:var(--slate);max-width:40em}
.article{display:grid;grid-template-columns:1.15fr .85fr;gap:56px;align-items:start}
.prose h2{font-size:28px;margin:36px 0 12px}
.prose h2:first-child{margin-top:0}
.prose p{margin-bottom:14px;max-width:36em}
.prose ul{padding-left:0;list-style:none;margin-bottom:14px}
.prose ul li{padding:10px 0 10px 28px;position:relative;border-bottom:1px solid var(--line)}
.prose ul li::before{content:"";position:absolute;left:4px;top:1.15em;width:9px;height:9px;border-radius:50%;background:var(--red)}
.sticky{position:sticky;top:24px}
.quote-alt{border:1px solid var(--line);border-top:6px solid var(--red);box-shadow:none}
.related{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}
.related a{border:1.5px solid var(--line);border-radius:10px;padding:8px 14px;text-decoration:none;font-weight:600;font-size:15px;color:var(--ink)}
.related a:hover{border-color:var(--red);color:var(--red)}
.claim{background:var(--white);border:1px solid var(--line);border-top:6px solid var(--red);border-radius:18px;padding:30px}
.checks{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;margin-bottom:16px}
.checks label{display:flex;gap:8px;align-items:center;font-size:15px}
.checks input{accent-color:var(--red)}
.perks{list-style:none;display:grid;gap:22px}
.perks h3{font-size:20px;margin-bottom:4px}
.perks p{color:var(--slate)}
.biz-pros{max-width:360px;margin-bottom:28px}
.filters{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:28px}
.filters button{font:inherit;font-size:15px;font-weight:600;padding:8px 16px;border-radius:999px;border:1.5px solid var(--line);background:var(--white);color:var(--ink);cursor:pointer}
.filters button:hover{border-color:var(--red)}
.filters button[aria-pressed=true]{background:var(--black);border-color:var(--black);color:var(--white)}
.city-filter{display:flex;align-items:center;gap:12px;margin:-12px 0 24px}
.city-filter label{font-weight:700;font-size:15px}
.city-filter select{font:inherit;font-size:15px;font-weight:600;padding:8px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--white);color:var(--ink);max-width:100%}
.count{color:var(--slate);font-size:15px;margin-bottom:16px}
.co-list{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:16px}
.co{border:1px solid var(--line);border-radius:14px;padding:22px 22px 20px;background:var(--white);display:flex;flex-direction:column;gap:10px}
.co h3{font-size:21px;line-height:1.2}
.co h3 a{color:var(--ink);text-decoration:none}
.co h3 a:hover{color:var(--red)}
.co .where{color:var(--slate);font-size:15px}
.tags{display:flex;flex-wrap:wrap;gap:6px}
.tags li{list-style:none;font-size:13px;font-weight:600;background:var(--stone);border-radius:6px;padding:3px 9px}
.co .actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:auto;padding-top:6px}
.btn-sm{padding:9px 14px;font-size:15px}
.btn-outline{background:var(--white);color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line)}
.btn-outline:hover{background:var(--stone)}
.facts{list-style:none;border-top:3px solid var(--red);margin-bottom:24px}
.facts li{display:grid;grid-template-columns:150px 1fr;gap:16px;padding:14px 0;border-bottom:1px solid var(--line)}
.facts b{font-weight:700}
.note{background:var(--stone);border-radius:12px;padding:16px 18px;font-size:15px;color:var(--slate);margin-top:20px}
.pest-cos{list-style:none;display:grid;gap:0;border-top:1px solid var(--line);margin-bottom:14px}
.pest-cos li{padding:12px 0;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.pest-cos a{font-weight:700;color:var(--ink);text-decoration:none}
.pest-cos a:hover{color:var(--red)}
.pest-cos span{color:var(--slate);font-size:15px}
.prose .facts li::before,.prose .tags li::before,.prose .pest-cos li::before{content:none}
.prose .facts li{padding:14px 0}
.prose .tags li{padding:3px 9px;border-bottom:0}
.prose .pest-cos li{padding:12px 0}
.simple{min-height:70vh;display:grid;place-items:center;text-align:center;padding:64px 24px}
.simple img{max-width:280px;margin:0 auto 20px}
.simple h1{font-size:clamp(36px,5vw,56px);margin-bottom:14px}
.simple p{color:var(--slate);font-size:18px;max-width:30em;margin:0 auto 26px}
.legal{max-width:760px}
.legal h2{font-size:24px;margin:30px 0 8px}
.legal p,.legal li{color:#2E2E2E;margin-bottom:10px}
.legal ul{padding-left:20px}
.site-foot{background:var(--black);color:#B5B5B5;padding:56px 0 36px;font-size:15px;border-top:4px solid var(--red)}
.foot-top{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:40px;margin-bottom:36px}
.pest-cos span a.tel{color:inherit;font-weight:600;text-decoration:none;white-space:nowrap}
.pest-cos span a.tel:hover{color:var(--red)}
.prose .pest-cos b{font-weight:700}
.foot-logo img{width:150px;height:auto}
.site-foot h3{color:var(--white);font-size:15px;margin-bottom:10px}
.site-foot ul{list-style:none;display:grid;gap:6px}
.site-foot a{color:var(--white);text-decoration:none}
.site-foot a:hover{color:#FF6B70;text-decoration:underline}
.fine{border-top:1px solid rgba(255,255,255,.12);padding-top:22px;font-size:13px;line-height:1.6}
.svc-map{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 340px;background:var(--white);border:1px solid var(--line);border-radius:18px;overflow:hidden;box-shadow:0 18px 50px -30px rgba(0,0,0,.35)}
.map-canvas{min-height:520px;background:#E9E7E3;position:relative;z-index:0}
.map-canvas .map-msg{position:absolute;inset:0;display:grid;place-items:center;color:var(--slate);font-size:15px;padding:20px;text-align:center}
.map-side{border-left:1px solid var(--line);display:flex;flex-direction:column;min-height:0;max-height:520px}
.map-side h3{font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--slate);padding:20px 20px 10px}
.city-list{list-style:none;display:flex;flex-wrap:wrap;gap:6px;padding:0 20px 16px;border-bottom:1px solid var(--line)}
.city-list button{font:inherit;font-size:14px;font-weight:600;background:var(--white);color:var(--ink);border:1px solid var(--line);border-radius:999px;padding:6px 12px;cursor:pointer;display:inline-flex;gap:6px;align-items:center}
.city-list button:hover{border-color:var(--red)}
.city-list button[aria-pressed=true]{background:var(--black);border-color:var(--black);color:var(--white)}
.city-list button b{background:var(--red);color:var(--white);border-radius:999px;font-size:12px;min-width:20px;height:20px;display:inline-grid;place-items:center;padding:0 6px}
.city-panel{position:absolute;right:calc(340px + 16px);bottom:34px;width:290px;max-height:330px;overflow:auto;z-index:500;background:var(--white);border-radius:14px;border-top:5px solid var(--red);box-shadow:0 14px 40px -12px rgba(0,0,0,.45);padding:16px 18px 18px}
.city-panel[hidden]{display:none}
.panel-x{position:absolute;top:10px;right:10px;width:32px;height:32px;border:0;border-radius:8px;background:var(--stone);color:var(--ink);font-size:22px;line-height:1;cursor:pointer}
.panel-x:hover{background:var(--line)}
.city-panel h4{padding-right:36px;font-size:22px;margin-bottom:2px}
.city-panel p{color:var(--slate);font-size:15px}
.city-panel ul{list-style:none;margin-top:12px;border-top:1px solid var(--line)}
.city-panel li a{display:block;padding:10px 0;border-bottom:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:600;font-size:15px}
.city-panel li a:hover{color:var(--red)}
.city-panel .all{display:inline-block;margin-top:14px;font-weight:700;font-size:15px}
.map-note{color:var(--slate);font-size:14px;margin-top:14px}
.city-pin{background:var(--red);color:var(--white);border:3px solid var(--black);border-radius:50%;display:grid!important;place-items:center;font:800 13px/1 Archivo,system-ui,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.35);transition:transform .15s}
.city-pin.on{background:var(--black);border-color:var(--red);transform:scale(1.18)}
.city-pin:focus-visible{outline:3px solid var(--black);outline-offset:3px}
.leaflet-tooltip.city-tip{font:700 13px/1.2 Archivo,system-ui,sans-serif;color:var(--ink);border:0;border-radius:6px;padding:5px 9px;box-shadow:0 4px 14px rgba(0,0,0,.22)}
.map-canvas .leaflet-tile-pane{filter:grayscale(1) brightness(1.04) contrast(.92)}
.leaflet-container a.leaflet-popup-close-button{color:var(--ink)}
@media (max-width:960px){
.svc-map{grid-template-columns:1fr}
.map-canvas{min-height:380px}
.map-side{border-left:0;border-top:1px solid var(--line);max-height:none}
.panel-x{display:none}
.city-panel[hidden]{display:block}
.city-panel{position:static;width:auto;max-height:none;box-shadow:none;border-radius:0;border-top:0;padding:18px 20px 20px}
.hero-grid,.article,.hire,.biz-band .wrap{grid-template-columns:1fr}
.biz-band .btn{justify-self:start}
.sticky{position:static}
.pest-list{grid-template-columns:1fr}
.co-list{grid-template-columns:1fr}
.facts li{grid-template-columns:1fr;gap:2px}
.steps{grid-template-columns:1fr;gap:28px}
.foot-top{grid-template-columns:1fr 1fr}
.site-nav a:not(.btn){display:none}
.nav-toggle{display:inline-block}
.site-nav{gap:10px}
.site-nav.open .nav-links{display:flex}
.nav-links{display:none;position:absolute;left:0;right:0;top:100%;z-index:50;flex-direction:column;background:var(--white);border-bottom:4px solid var(--red);box-shadow:0 12px 24px rgba(0,0,0,.12);padding:6px 24px 14px}
.site-nav .nav-links a:not(.btn){display:block;padding:12px 0;border-bottom:1px solid var(--line);font-size:17px}
.site-nav .nav-links a:last-child{border-bottom:0}
}
@media (max-width:560px){
.site-foot{padding-bottom:96px}
.wrap{padding:0 16px}
.two,.checks{grid-template-columns:1fr}
.hero{padding:44px 0 56px}
.band{padding:60px 0}
.quote,.claim{padding:22px}
.brand img{height:50px}
.site-head .wrap{min-height:66px}
.foot-top{grid-template-columns:1fr}
.pest-list .go{display:none}
.site-head .wrap{gap:10px}
.site-nav .btn,.nav-toggle{padding:8px 11px;font-size:14px}
.nav-links{padding:6px 16px 14px}
}
@media (max-width:400px){
.brand img{height:40px}
}`;

const head = (title, desc, pth) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${pth}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="${SITE}/img/icon-512.png">
<meta name="theme-color" content="#111111">
<link rel="icon" href="/img/favicon-64.png" type="image/png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-head"><div class="wrap">
<a class="brand" href="/"><img src="/img/logo-horizontal.png" width="575" height="180" alt="FW Pest Pros"></a>
<nav class="site-nav" aria-label="Main">
<button type="button" class="nav-toggle" aria-expanded="false" aria-controls="nav-links">Menu</button>
<div class="nav-links" id="nav-links"><a href="/companies">Companies</a><a href="/pest-control">Cities</a><a href="/#pests">Pests</a><a href="/#how">How it works</a><a href="/for-businesses">For businesses</a></div><a class="btn" href="/#quote">Get quotes</a>
</nav></div></header>
<main id="main">`;

const foot = `</main>
<footer class="site-foot on-dark"><div class="wrap">
<div class="foot-top">
<div><a class="foot-logo" href="/"><img src="/img/logo-dark.png" width="548" height="549" alt="FW Pest Pros"></a><p style="margin-top:14px;max-width:24em">Helping Fort Worth homeowners compare local pest control companies.</p></div>
<div><h3>Pests</h3><ul>${pests.map(p=>`<li><a href="/${p.slug}">${p.name}</a></li>`).join('')}</ul></div>
<div><h3>Cities</h3><ul><li><a href="/companies">Fort Worth</a></li>${cities.slice(0,7).map(c=>`<li><a href="/pest-control/${c.slug}">${c.name}</a></li>`).join('')}<li><a href="/pest-control">All cities</a></li></ul></div>
<div><h3>FW Pest Pros</h3><ul><li><a href="/#quote">Get quotes</a></li><li><a href="/companies">Compare companies</a></li><li><a href="/for-businesses">For pest control companies</a></li><li><a href="/privacy">Privacy</a></li><li><a href="/terms">Terms</a></li><li><a href="mailto:${EMAIL}">${EMAIL}</a></li></ul></div>
</div>
<p class="fine">FW Pest Pros is a directory and referral service, not a pest control company, and does not perform pest control work. Information on this site is for general reference. Before hiring, check each provider's license, insurance, pricing and service details directly. &copy; 2026 FW Pest Pros.</p>
</div></footer>
<script>
(function(){var nav=document.querySelector('.site-nav'),b=nav&&nav.querySelector('.nav-toggle');if(!b)return;
function set(o){nav.classList.toggle('open',o);b.setAttribute('aria-expanded',o?'true':'false');b.textContent=o?'Close':'Menu';}
b.addEventListener('click',function(){set(!nav.classList.contains('open'));});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){set(false);b.focus();}});
document.addEventListener('click',function(e){if(nav.classList.contains('open')&&!nav.contains(e.target))set(false);});
nav.querySelectorAll('.nav-links a').forEach(function(a){a.addEventListener('click',function(){set(false);});});})();
</script>
</body>
</html>`;

const quoteForm = (preset, page, alt) => `<div class="quote${alt?' quote-alt':''}" id="quote">
<h2 class="display">Get free quotes</h2>
<p class="sub">One short form. Local companies reach out to you.</p>
<form name="quote-request" method="POST" action="/thanks" data-netlify="true" netlify-honeypot="company-website">
<input type="hidden" name="form-name" value="quote-request">
<input type="hidden" name="page" value="${page}">
<p class="hp" aria-hidden="true"><label>Leave empty <input name="company-website" tabindex="-1" autocomplete="off"></label></p>
<fieldset><legend>What's the problem?</legend><div class="tiles">
${formPests.map((p,i)=>`<label class="tile"><input type="radio" name="pest" value="${p.v}"${p.v===preset?' checked':''}${i===0?' required':''}><span><b>${p.v}</b><small>${p.h}</small></span></label>`).join('\n')}
</div></fieldset>
<div class="two">
<div><label class="f" for="zip-${page}">ZIP code</label><input id="zip-${page}" name="zip" inputmode="numeric" pattern="[0-9]{5}" maxlength="5" autocomplete="postal-code" required></div>
<div><label class="f" for="when-${page}">How soon?</label><select id="when-${page}" name="timing" required><option value="">Choose one</option><option>As soon as possible</option><option>This week</option><option>Within a month</option><option>Just comparing prices</option></select></div>
</div>
<label class="f" for="name-${page}">Your name</label><input id="name-${page}" name="name" autocomplete="name" required>
<div class="two">
<div><label class="f" for="phone-${page}">Phone</label><input id="phone-${page}" name="phone" type="tel" autocomplete="tel" required></div>
<div><label class="f" for="email-${page}">Email</label><input id="email-${page}" name="email" type="email" autocomplete="email" required></div>
</div>
<label class="f" for="details-${page}">Anything else we should know? (optional)</label><textarea id="details-${page}" name="details" rows="3"></textarea>
<button class="btn" type="submit">Send my request</button>
<p class="consent">By sending, you agree that FW Pest Pros may share your request with a few local pest control companies so they can contact you about a quote. See our <a href="/privacy">privacy page</a>.</p>
</form></div>`;

const files = {};
files['styles.css'] = css.trim();
files['index.html'] = head('FW Pest Pros | Compare pest control companies in Fort Worth, TX','Compare local pest control companies in Fort Worth. Request free quotes for termites, rodents, bed bugs, mosquitoes, ants, roaches and more.','/') + `
<section class="hero on-dark"><div class="wrap hero-grid">
<div>
<h1 class="display">What's bugging your Fort Worth home?</h1>
<p class="lead">Pick the pest, add your ZIP code, and we'll pass your request to local pest control companies that handle it. You compare quotes and choose.</p>
<ul class="hero-points"><li>Free for homeowners</li><li>Local companies serving Fort Worth and nearby cities</li><li>No account, no spam lists</li></ul>
<p class="hero-note">Run a pest control company? <a href="/for-businesses">Claim your free listing</a>.</p>
</div>
${quoteForm('','home',false)}
</div></section>
<section class="band" id="pests"><div class="wrap">
<div class="head"><h2 class="display">Not sure what you're dealing with?</h2><p>Start with the signs. Each guide covers what to look for, when to call, and what to ask before you hire.</p></div>
<ul class="pest-list">${pests.map(p=>`<li><a href="/${p.slug}"><span><strong>${p.name}</strong><em>${p.hint}</em></span><span class="go">Signs and questions</span></a></li>`).join('')}</ul>
</div></section>
<section class="band band-stone" id="how"><div class="wrap">
<div class="head"><h2 class="display">How it works</h2><p>Three steps, and you stay in charge of who you hire.</p></div>
<ol class="steps">
<li><h3>Tell us the problem</h3><p>Choose the pest, add your ZIP code and how soon you need help.</p></li>
<li><h3>We pass it on</h3><p>Your request goes to local pest control companies that serve your area and handle that pest.</p></li>
<li><h3>Compare and choose</h3><p>Companies contact you with quotes. Ask questions, compare, and hire the one that fits.</p></li>
</ol></div></section>
<section class="band"><div class="wrap hire">
<div><div class="head" style="margin-bottom:24px"><h2 class="display">Before you hire anyone</h2><p>Good companies are happy to answer these. If one won't, keep looking.</p></div>
<img class="hire-pros" src="/img/two-pros.png" width="517" height="359" alt="Two cartoon pest control technicians in red uniforms with spray gear" loading="lazy"></div>
<ul class="checklist">
<li>Are you licensed with the Texas Department of Agriculture? You can look up any license on the TDA website.</li>
<li>Will you inspect first and explain what you found?</li>
<li>What exactly will you treat, with what, and is it safe for kids and pets?</li>
<li>How many visits are included, and what does a follow-up cost?</li>
<li>Is there a guarantee, and what does it cover?</li>
<li>Can I get the price and plan in writing?</li>
</ul></div></section>
<section class="band band-stone" id="map"><div class="wrap">
<div class="head"><h2 class="display">Where our companies are based</h2><p>${companies.length} local pest control companies, based in ${cityGroups.length} cities in Fort Worth and nearby. The numbers count companies based in each city. Most also serve the surrounding area, so to see everyone who serves your city, use the <a href="/pest-control">city pages</a>.</p></div>
<div class="svc-map">
<div class="map-canvas" id="svc-map" role="region" aria-label="Map of cities with listed pest control companies"><p class="map-msg">Loading map…</p></div>
<div class="map-side">
<h3>Based in</h3>
<ul class="city-list">${cityGroups.map(g=>`<li><button type="button" data-city="${esc(g.city)}" aria-pressed="false">${esc(g.city)} <b>${g.cos.length}</b></button></li>`).join('')}</ul>
<div class="city-panel" id="city-panel" aria-live="polite"><h4 class="display">Pick a city</h4><p>Tap a city on the map or in the list to see the companies based there. <a href="/pest-control">Who serves your city</a></p><a class="all" href="/companies">Browse all ${companies.length} companies</a></div>
</div>
</div>
<p class="map-note">Don't see your city? Send a request with your ZIP code and we'll check who covers it.</p>
</div></section>
<script>window.FWP_CITIES=${JSON.stringify(cityGroups).replace(/</g,'\\u003c')};</script>
<script>
(function(){
var el=document.getElementById('svc-map'),panel=document.getElementById('city-panel'),cities=window.FWP_CITIES,pins={},map,loaded=false;
var btns=[].slice.call(document.querySelectorAll('.city-list button'));
function escH(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function desk(){return window.matchMedia('(min-width:961px)').matches;}
function find(name){for(var i=0;i<cities.length;i++)if(cities[i].city===name)return cities[i];}
function select(name,fromMap){
  var g=find(name);if(!g)return;
  btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.city===name?'true':'false');});
  panel.innerHTML='<h4 class="display">'+escH(g.city)+'</h4><p>'+g.cos.length+(g.cos.length===1?' company':' companies')+' based here</p><ul>'+g.cos.map(function(c){return '<li><a href="/companies/'+encodeURIComponent(c.s)+'">'+escH(c.n)+'</a></li>';}).join('')+'</ul>'+(g.p?'<a class="all" href="/pest-control/'+g.p+'">Everyone who serves '+escH(g.city)+'</a>':'')+'<a class="all" href="/companies">Browse all companies</a><button type="button" class="panel-x" aria-label="Close">&times;</button>';
  panel.hidden=false;panel.querySelector('.panel-x').onclick=function(){panel.hidden=true;btns.forEach(function(b){b.setAttribute('aria-pressed','false');});Object.keys(pins).forEach(function(k){var e=pins[k].getElement();if(e)e.classList.remove('on');});};
  if(map){
    Object.keys(pins).forEach(function(k){var e=pins[k].getElement();if(e)e.classList.toggle('on',k===name);});
    var z=Math.max(map.getZoom(),10),pt=map.project(g.ll,z);
    if(desk())pt=pt.add([160,0]);
    if(!fromMap||desk())map.flyTo(map.unproject(pt,z),z,{duration:.6});
  }
}
btns.forEach(function(b){b.addEventListener('click',function(){select(b.dataset.city,false);});});
function draw(){
  el.innerHTML='';
  var mobile=window.matchMedia('(pointer:coarse)').matches;
  map=L.map(el,{scrollWheelZoom:false,dragging:!mobile,tap:false,zoomSnap:.25});
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
  var bounds=[];
  cities.forEach(function(g){
    var n=g.cos.length,s=Math.round(26+Math.sqrt(n)*6);
    var m=L.marker(g.ll,{icon:L.divIcon({className:'city-pin',html:String(n),iconSize:[s,s]}),title:g.city+': '+n+(n===1?' company':' companies'),alt:g.city,riseOnHover:true,zIndexOffset:n*10}).addTo(map);
    m.bindTooltip(escH(g.city),{direction:'top',offset:[0,-s/2],className:'city-tip'});
    m.on('click',function(){select(g.city,true);});
    pins[g.city]=m;bounds.push(g.ll);
  });
  map.fitBounds(bounds,desk()?{paddingTopLeft:[36,36],paddingBottomRight:[300,36]}:{padding:[30,30]});
  if(mobile){map.on('click',function(){map.dragging.enable();});}
  var cur=btns.filter(function(b){return b.getAttribute('aria-pressed')==='true';})[0];if(cur)select(cur.dataset.city,true);
}
function load(){
  if(loaded)return;loaded=true;
  var css=document.createElement('link');css.rel='stylesheet';css.href='/vendor/leaflet/leaflet.css';document.head.appendChild(css);
  var js=document.createElement('script');js.src='/vendor/leaflet/leaflet.js';js.onload=draw;js.onerror=function(){el.innerHTML='<p class="map-msg">The map could not load. Use the city list to browse companies.</p>';};document.head.appendChild(js);
}
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();load();}},{rootMargin:'400px'});io.observe(el);}else load();
})();
</script>
<section class="biz-band on-dark"><div class="wrap">
<div><h2 class="display">Own a pest control company in Fort Worth?</h2><p>Make sure homeowners see your correct details. Basic listings are free.</p></div>
<a class="btn btn-dark" href="/for-businesses">Claim your listing</a>
</div></section>
<section class="band"><div class="wrap">
<div class="head"><h2 class="display">Questions</h2></div>
<div class="faq">
<details><summary>Is this free?</summary><p>Yes. Requesting quotes through FW Pest Pros costs homeowners nothing.</p></details>
<details><summary>Who will contact me?</summary><p>A few local pest control companies that serve your area and handle your type of pest. Some of these companies may pay FW Pest Pros for listings or referrals.</p></details>
<details><summary>Do you recommend or guarantee a company?</summary><p>No. We help you compare local options. Check each company's license, insurance, pricing and guarantee before you hire.</p></details>
<details><summary>How fast will I hear back?</summary><p>It depends on the company and how busy they are. If it's urgent, choose "As soon as possible" in the form.</p></details>
<details><summary>I run a pest control company. How do I get listed?</summary><p>Use the <a href="/for-businesses">claim your listing</a> form, or email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p></details>
</div></div></section>` + foot;

for (const p of pests) {
  const others = pests.filter(o=>o.slug!==p.slug);
  files[p.slug+'.html'] = head(`${p.name} in Fort Worth: signs, when to call, what to ask | FW Pest Pros`, `Signs of ${p.name.toLowerCase()} in Fort Worth homes, when to call a pro, and what to ask before you hire. Request free quotes from local companies.`, '/'+p.slug) + `
<section class="page-hero on-dark"><div class="wrap">
<p class="crumbs"><a href="/">Home</a> / <a href="/#pests">Pests</a> / ${p.name}</p>
<h1 class="display">${p.name} in Fort Worth</h1>
<p>${p.intro}</p>
</div></section>
<section class="band"><div class="wrap article">
<div class="prose">
<h2 class="display">Signs to look for</h2>
<ul>${p.signs.map(s=>`<li>${s}</li>`).join('')}</ul>
<h2 class="display">When to call a pro</h2>
<p>${p.when}</p>
<h2 class="display">What to ask before you hire</h2>
<ul>${p.ask.map(s=>`<li>${s}</li>`).join('')}</ul>
${p.noList?`<h2 class="display">Finding a company for ${p.name.toLowerCase()}</h2>
<p>Our listings don't yet show which companies treat ${p.name.toLowerCase()}. Ask when you call, or mention it in the quote form and local companies will tell you if they handle it.</p>
<p><a href="/companies">Compare Fort Worth pest control companies</a></p>`:`<h2 class="display">Fort Worth companies that treat ${p.name.toLowerCase()}</h2>
<ul class="pest-cos">${companies.filter(c=>c.pests.includes(p.tag||p.slug)).map(c=>`<li><a href="/companies/${c.slug}">${esc(c.name)}</a><span>${esc(c.city)}</span></li>`).join('')}</ul>
<p><a href="/companies?pest=${p.tag||p.slug}">Compare all ${(p.tag?PEST_LABELS[p.tag]:p.name).toLowerCase()} companies</a></p>`}
<h2 class="display">Other pests</h2>
<div class="related">${others.map(o=>`<a href="/${o.slug}">${o.name}</a>`).join('')}</div>
</div>
<div class="sticky">${quoteForm(p.form||p.name,p.slug,true)}</div>
</div></section>` + foot;
}

// City pages (Ring 1: Tarrant County). A company is listed for a city only when its own source says so:
// it is based there, its stated service area names the city, or its stated service area covers all of Tarrant County.
for (const city of cities) {
  const groups = cityCos(city);
  const all = [...groups.based, ...groups.named, ...groups.county];
  const counts = Object.keys(PEST_LABELS).map(k => [k, all.filter(c => c.pests.includes(k)).length]).filter(([, n]) => n > 0);
  const near = city.near.map(s => cities.find(x => x.slug === s)).filter(Boolean);
  const list = (cos, why) => `<ul class="pest-cos">${cos.map(c=>`<li><a href="/companies/${c.slug}">${esc(c.name)}</a><span>${why(c)} · <a class="tel" href="${telHref(c.phone)}">${esc(c.phone)}</a></span></li>`).join('')}</ul>`;
  const ld = {"@context":"https://schema.org","@type":"ItemList","name":`Pest control companies serving ${city.name}, TX`,"itemListElement":all.map((c,i)=>({"@type":"ListItem","position":i+1,"url":`${SITE}/companies/${c.slug}`,"name":c.name}))};
  files['pest-control/' + city.slug + '.html'] = head(`Pest control in ${city.name}, TX: compare ${all.length} local companies | FW Pest Pros`, `Compare ${all.length} pest control companies that serve ${city.name}, TX, for termites, rodents, mosquitoes, ants, roaches and more. Local pest notes and free quotes.`, '/pest-control/' + city.slug) + `
<section class="page-hero on-dark"><div class="wrap">
<p class="crumbs"><a href="/">Home</a> / <a href="/pest-control">Cities</a> / ${esc(city.name)}</p>
<h1 class="display">Pest control in ${esc(city.name)}, TX</h1>
<p>${esc(city.intro)} Here are ${all.length} pest control companies that serve ${esc(city.name)}, based on their own websites and listings.</p>
</div></section>
<section class="band"><div class="wrap article">
<div class="prose">
<h2 class="display">Pest notes for ${esc(city.name)}</h2>
<ul>${city.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>
${groups.based.length?`<h2 class="display">Based in ${esc(city.name)}</h2>${list(groups.based, c=>esc(c.address.replace(/, TX.*$/,'')))}`:''}
${groups.named.length?`<h2 class="display">Name ${esc(city.name)} in their service area</h2>${list(groups.named, c=>'Based in '+esc(c.city))}`:''}
${groups.county.length?`<h2 class="display">Serve all of Tarrant County</h2>${list(groups.county, c=>'Based in '+esc(c.city))}`:''}
<h2 class="display">What these companies treat</h2>
<ul class="pest-cos">${counts.map(([k,n])=>`<li>${pests.some(p=>(p.tag||p.slug)===k)?`<a href="/${pests.find(p=>(p.tag||p.slug)===k).slug}">${PEST_LABELS[k]}</a>`:`<b>${PEST_LABELS[k]}</b>`}<span>${n} ${n===1?'company':'companies'}</span></li>`).join('')}</ul>
${near.length?`<h2 class="display">Nearby cities</h2><div class="related">${near.map(o=>`<a href="/pest-control/${o.slug}">${esc(o.name)}</a>`).join('')}<a href="/pest-control">All cities</a></div>`:''}
<div class="note">Service areas come from each company's own website or listing and can change. Confirm a company covers your address, and check its license, insurance and pricing before hiring. Own a company that serves ${esc(city.name)}? <a href="/for-businesses">Claim or update your listing</a>.</div>
</div>
<div class="sticky">${quoteForm('', 'city-' + city.slug, true)}</div>
</div></section>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>` + foot;
}

files['pest-control.html'] = head('Pest control in Fort Worth and Tarrant County cities | FW Pest Pros', `Find pest control companies that serve your city: Fort Worth, Arlington, Keller, Mansfield, North Richland Hills and ${cities.length - 4} more Tarrant County cities.`, '/pest-control') + `
<section class="page-hero on-dark"><div class="wrap">
<p class="crumbs"><a href="/">Home</a> / Cities</p>
<h1 class="display">Pest control by city</h1>
<p>FW Pest Pros covers Fort Worth and Tarrant County. Pick your city to see the companies that serve it and local pest notes.</p>
</div></section>
<section class="band"><div class="wrap">
<ul class="pest-list city-hub">
<li><a href="/companies"><span><strong>Fort Worth</strong><em>All ${companies.length} listed companies</em></span><span class="go">Compare</span></a></li>
${cities.map(c=>{const n=cityCos(c);const t=n.based.length+n.named.length+n.county.length;return `<li><a href="/pest-control/${c.slug}"><span><strong>${esc(c.name)}</strong><em>${t} companies serve it</em></span><span class="go">See companies</span></a></li>`;}).join('\n')}
</ul>
<div class="note">Don't see your city? Send a request with your ZIP code and we'll check who covers it. <a href="/#quote">Get free quotes</a>.</div>
</div></section>` + foot;

files['for-businesses.html'] = head('For pest control companies | FW Pest Pros','Claim or update your free FW Pest Pros listing and reach Fort Worth homeowners looking for pest control.','/for-businesses') + `
<section class="page-hero on-dark"><div class="wrap">
<p class="crumbs"><a href="/">Home</a> / For businesses</p>
<h1 class="display">Get found by Fort Worth homeowners</h1>
<p>FW Pest Pros helps local homeowners compare pest control companies. Claim your free listing so they see the right details, and ask about getting more requests.</p>
</div></section>
<section class="band"><div class="wrap article">
<div>
<img class="biz-pros" src="/img/two-pros.png" width="517" height="359" alt="Two cartoon pest control technicians in red uniforms with spray gear" loading="lazy">
<ul class="perks">
<li><h3>A free basic listing</h3><p>Your company name, phone, website, services and service area, kept accurate.</p></li>
<li><h3>Requests that match your work</h3><p>Tell us which pests and cities you cover, so the requests you hear about fit your business.</p></li>
<li><h3>Featured placement and lead options</h3><p>Want more requests? Ask us about featured spots and pay-per-lead options. See our <a href="/terms">terms</a>.</p></li>
<li><h3>Easy to change</h3><p>Email us any time to update your details or remove your listing.</p></li>
</ul>
</div>
<div class="claim" id="claim">
<h2 class="display" style="font-size:28px;margin-bottom:4px">Claim or update your listing</h2>
<p class="consent" style="margin:0 0 18px;font-size:15px">We reply by email, usually within one business day.</p>
<form name="claim-listing" method="POST" action="/thanks" data-netlify="true" netlify-honeypot="company-url">
<input type="hidden" name="form-name" value="claim-listing">
<p class="hp" aria-hidden="true"><label>Leave empty <input name="company-url" tabindex="-1" autocomplete="off"></label></p>
<label class="f" for="c-company">Company name</label><input id="c-company" name="company" autocomplete="organization" required>
<div class="two">
<div><label class="f" for="c-name">Your name</label><input id="c-name" name="contact-name" autocomplete="name" required></div>
<div><label class="f" for="c-phone">Phone</label><input id="c-phone" name="phone" type="tel" autocomplete="tel"></div>
</div>
<label class="f" for="c-email">Email</label><input id="c-email" name="email" type="email" autocomplete="email" required>
<label class="f" for="c-site">Website (optional)</label><input id="c-site" name="website" type="url" placeholder="https://">
<fieldset><legend>Services you offer</legend><div class="checks">
${['Termites','Rodents','Bed bugs','Mosquitoes','Ants','Roaches','Scorpions and spiders','Wildlife'].map(s=>`<label><input type="checkbox" name="services" value="${s}"> ${s}</label>`).join('')}
</div></fieldset>
<label class="f" for="c-areas">Cities you serve</label><input id="c-areas" name="areas" placeholder="Fort Worth, Keller, Benbrook">
<label class="f" for="c-notes">Anything to add or update?</label><textarea id="c-notes" name="notes" rows="3"></textarea>
<button class="btn" type="submit">Send listing details</button>
</form></div>
</div></section>` + foot;

files['privacy.html'] = head('Privacy | FW Pest Pros','How FW Pest Pros collects and uses the information you send us.','/privacy') + `
<section class="page-hero on-dark"><div class="wrap"><h1 class="display">Privacy</h1><p>Plain language on what we collect and what we do with it. Last updated December 2026.</p></div></section>
<section class="band"><div class="wrap legal">
<h2>What we collect</h2><p>When you send a quote request, we collect what you type into the form: the pest problem, your ZIP code, timing, name, phone, email and any details you add. Pest control companies that use the listing form send us their business and contact details.</p>
<h2>How we use it</h2><ul><li>To pass your request to a few local pest control companies so they can contact you about a quote.</li><li>To reply to you and follow up on your request.</li><li>To keep company listings accurate.</li></ul>
<h2>Who we share it with</h2><p>We share quote requests only with pest control companies that may be able to help. Some of these companies may pay FW Pest Pros for listings or referrals. We don't sell your information to data brokers or advertisers. Forms on this site are processed by our hosting provider, Netlify.</p>
<h2>Your choices</h2><p>To see, correct or delete the information you sent us, email <a href="mailto:${EMAIL}">${EMAIL}</a>. Companies can ask to update or remove their listing the same way.</p>
<h2>Contact</h2><p>FW Pest Pros, Fort Worth, Texas. <a href="mailto:${EMAIL}">${EMAIL}</a></p>
</div></section>` + foot;

files['terms.html'] = head('Terms | FW Pest Pros','Terms for using FW Pest Pros, and for pest control companies that buy featured listings or leads.','/terms') + `
<section class="page-hero on-dark"><div class="wrap"><h1 class="display">Terms</h1><p>Plain-language terms for using this site and for companies that pay for featured listings or leads. Last updated December 2026.</p></div></section>
<section class="band"><div class="wrap legal">
<h2>Who we are</h2><p>FW Pest Pros is an online directory that helps homeowners in Fort Worth and Tarrant County, Texas compare pest control companies and request quotes. "We" means FW Pest Pros. "You" means anyone using the site, or a pest control company that signs up for a paid plan.</p>
<h2>For homeowners</h2><ul><li>Listings and pages are general information, not recommendations. We don't do pest control work and we aren't part of any company listed here.</li><li>Check each company's license, insurance, pricing and reviews before you hire them. Any agreement for work is between you and that company.</li><li>When you send a quote request, we share it with a few local companies so they can contact you. See our <a href="/privacy">privacy page</a>.</li></ul>
<h2>Free listings</h2><p>A basic listing is free. We may add, edit or remove listings to keep the directory accurate. Companies can ask us to update or remove their listing at <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
<h2>Paid plans for pest control companies</h2>
<p><strong>Featured Listing: $99 per month.</strong> Your company is placed at the top of the directory and receives homeowner quote requests that match the pests and cities you serve. It's billed monthly in advance and renews each month until you cancel.</p>
<p><strong>Free trial.</strong> New sign-ups get a 30-day free trial. A card is required to start. If you don't cancel before the trial ends, the monthly fee starts on the trial's end date.</p>
<p><strong>Lead fee: $35 per lead.</strong> A lead is one homeowner quote request that we deliver to you. Your first 3 leads are free. Lead fees are added to your next monthly bill.</p>
<p><strong>Lead credits.</strong> If a lead is a duplicate, has fake or unreachable contact details, or is for a pest or city you told us you don't serve, email us within 7 days of receiving it and we'll review it. If we agree, we'll credit that lead fee on your next bill.</p>
<p><strong>No guarantees.</strong> We don't promise a set number of leads, calls or jobs, or any amount of revenue.</p>
<h2>Payment</h2><ul><li>You can pay by card, or by invoice if we've agreed to that. Payments are processed by Stripe.</li><li>Invoices are due within 15 days.</li><li>If a payment fails or an invoice is overdue, we may pause your featured placement and lead delivery until it's paid.</li><li>Prices don't include sales tax. If tax applies, it will appear on your bill.</li><li>We'll email you at least 30 days before any price change takes effect.</li></ul>
<h2>Canceling</h2><p>You can cancel any time by emailing <a href="mailto:${EMAIL}">${EMAIL}</a>. Your plan stays active until the end of the month you've already paid for, and we don't refund partial months. Lead fees for leads delivered before you cancel are still due. Your free basic listing stays up unless you ask us to remove it.</p>
<h2>Your responsibilities as a company</h2><ul><li>Keep the details you give us accurate, including the pests and cities you serve.</li><li>Hold any license and insurance that Texas law requires for your work.</li><li>Contact homeowners promptly and professionally.</li><li>Use a homeowner's details only to respond to their request. Don't sell or share them.</li></ul>
<p>We may suspend or end a paid plan if a company breaks these terms or gets repeated, serious complaints from homeowners.</p>
<h2>Limits on our responsibility</h2><p>We're not responsible for work done by any listed company, or for what happens between a homeowner and a company. The site is provided "as is." To the extent Texas law allows, our total responsibility to a company for any claim is limited to the fees it paid us in the 3 months before the claim.</p>
<h2>Changes to these terms</h2><p>We may update these terms. We'll change the date at the top, and we'll email companies on paid plans before any change that affects them takes effect.</p>
<h2>Texas law</h2><p>These terms are governed by the laws of the State of Texas.</p>
<h2>Contact</h2><p>FW Pest Pros, Fort Worth, Texas. <a href="mailto:${EMAIL}">${EMAIL}</a></p>
</div></section>` + foot;

files['thanks.html'] = head('Request sent | FW Pest Pros','Thanks for your request.','/thanks') + `
<section class="simple"><div><img src="/img/two-pros.png" width="517" height="359" alt=""><h1 class="display">Request sent</h1><p>Thanks. We've got your details and will pass them on. Expect a call or email soon. Questions? Write to <a href="mailto:${EMAIL}">${EMAIL}</a>.</p><a class="btn" href="/">Back to FW Pest Pros</a></div></section>` + foot;

files['404.html'] = head('Page not found | FW Pest Pros','This page could not be found.','/404') + `
<section class="simple"><div><img src="/img/two-pros.png" width="517" height="359" alt=""><h1 class="display">That page isn't here</h1><p>The link may be old or mistyped. Start from the home page, or request quotes directly.</p><a class="btn" href="/#quote">Get quotes</a></div></section>` + foot;

const coCard = c => `<li class="co" data-pests="${c.pests.join(' ')}" data-cities="${coCities[c.slug].join(' ')}">
<h3><a href="/companies/${c.slug}">${esc(c.name)}</a></h3>
<p class="where">${esc(c.city)}${c.since?` · since ${esc(c.since)}`:''}</p>
<ul class="tags">${tagList(c)}</ul>
<div class="actions"><a class="btn btn-sm" href="${telHref(c.phone)}">Call ${esc(c.phone)}</a><a class="btn btn-sm btn-outline" href="/companies/${c.slug}">Details</a></div>
</li>`;

files['companies.html'] = head('Compare pest control companies in Fort Worth, TX | FW Pest Pros', `Compare ${companies.length} pest control companies serving Fort Worth: termites, rodents, bed bugs, mosquitoes, ants, roaches and more. Phone numbers, service areas and services.`, '/companies') + `
<section class="page-hero on-dark"><div class="wrap">
<p class="crumbs"><a href="/">Home</a> / Companies</p>
<h1 class="display">Pest control companies serving Fort Worth</h1>
<p>${companies.length} local and regional companies, with what they treat and where they work. Call one directly, or send one request and let companies come to you.</p>
</div></section>
<section class="band"><div class="wrap">
<div class="filters" role="group" aria-label="Filter by pest"><button type="button" data-f="all" aria-pressed="true">All</button>${Object.entries(PEST_LABELS).map(([k,v])=>`<button type="button" data-f="${k}" aria-pressed="false">${v}</button>`).join('')}</div>
<div class="city-filter"><label for="city-pick">City</label><select id="city-pick"><option value="">Fort Worth and all cities</option>${[...cities].sort((a,b)=>a.name.localeCompare(b.name)).map(x=>`<option value="${x.slug}">${esc(x.name)}</option>`).join('')}</select></div>
<p class="count" id="count" aria-live="polite">Showing all ${companies.length} companies</p>
<ul class="co-list" id="cos">${companies.map(coCard).join('\n')}</ul>
<div class="note">Listings are for general reference and are not recommendations. Check each company's license, insurance and pricing before hiring. Own one of these companies? <a href="/for-businesses">Claim or update your listing</a>.</div>
</div></section>
<section class="biz-band on-dark"><div class="wrap">
<div><h2 class="display">Rather not call around?</h2><p>Send one short request and local companies that handle your pest will reach out.</p></div>
<a class="btn btn-dark" href="/#quote">Get free quotes</a>
</div></section>
<script>
(function(){var btns=document.querySelectorAll('.filters button'),cards=document.querySelectorAll('#cos .co'),count=document.getElementById('count'),pick=document.getElementById('city-pick'),labels=${JSON.stringify(PEST_LABELS)},pest='all';
function cityName(){return pick.value?pick.options[pick.selectedIndex].text:'';}
function apply(){var n=0,city=pick.value;cards.forEach(function(c){var show=(pest==='all'||c.dataset.pests.split(' ').indexOf(pest)>-1)&&(!city||c.dataset.cities.split(' ').indexOf(city)>-1);c.hidden=!show;if(show)n++;});
btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.f===pest?'true':'false');});
var t=n===1?'1 company':n+' companies';t+=pest==='all'?'':' treat '+labels[pest].toLowerCase();if(city)t+=(pest==='all'?' serve ':' in ')+cityName();if(pest==='all'&&!city)t='Showing all '+n+' companies';
count.textContent=t;
var qs=[];if(pest!=='all')qs.push('pest='+pest);if(city)qs.push('city='+city);try{history.replaceState(null,'','/companies'+(qs.length?'?'+qs.join('&'):''));}catch(e){}}
btns.forEach(function(b){b.addEventListener('click',function(){pest=b.dataset.f;apply();});});
pick.addEventListener('change',apply);
var u=new URLSearchParams(location.search),q=u.get('pest'),cq=u.get('city');if(q&&labels[q])pest=q;if(cq&&pick.querySelector('option[value="'+cq.replace(/[^a-z0-9-]/g,'')+'"]'))pick.value=cq;if(pest!=='all'||pick.value)apply();})();
</script>` + foot;

for (const c of companies) {
  const related = companies.filter(o => o.slug !== c.slug).map(o => ({o,
      score: (o.city === c.city ? 3 : 0) + o.pests.filter(t => c.pests.includes(t)).length + 0.5 * coCities[o.slug].filter(x => coCities[c.slug].includes(x)).length,
      tie: hash(c.slug + '|' + o.slug)}))
    .sort((a, b) => b.score - a.score || a.tie - b.tie).slice(0, 4).map(x => x.o);
  const ld = {"@context":"https://schema.org","@type":"PestControlService","name":c.name,"telephone":c.phone,"url":c.website||undefined,"areaServed":c.areas,"address":c.address};
  files['companies/' + c.slug + '.html'] = head(`${c.name}: pest control in ${c.city}, TX | FW Pest Pros`, `${c.name} in ${c.city}, TX. Phone ${c.phone}. ${c.pests.length?`Treats ${c.pests.map(t=>PEST_LABELS[t].toLowerCase()).join(', ')}.`:'General pest control.'} Service area, website and how to request a quote.`, '/companies/' + c.slug) + `
<section class="page-hero on-dark"><div class="wrap">
<p class="crumbs"><a href="/">Home</a> / <a href="/companies">Companies</a> / ${esc(c.name)}</p>
<h1 class="display">${esc(c.name)}</h1>
<p>${esc(c.about)}</p>
</div></section>
<section class="band"><div class="wrap article">
<div class="prose">
<ul class="facts">
<li><b>Phone</b><span><a href="${telHref(c.phone)}">${esc(c.phone)}</a></span></li>
${c.website?`<li><b>Website</b><span><a href="${esc(c.website)}" rel="nofollow noopener" target="_blank">${esc(c.website.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,''))}</a></span></li>`:''}
<li><b>Location</b><span>${esc(c.address)}</span></li>
<li><b>Service area</b><span>${esc(c.areas)}</span></li>
${c.since?`<li><b>In business since</b><span>${esc(c.since)}</span></li>`:''}
<li><b>Reviews</b><span><a href="${googleReviews(c)}" rel="nofollow noopener" target="_blank">See reviews on Google</a></span></li>
</ul>
${(()=>{const cs=cities.filter(x=>{const g=cityCos(x);return [...g.based,...g.named,...g.county].includes(c);});return cs.length?`<h2 class="display">City pages they appear on</h2><div class="related" style="margin-bottom:24px">${cs.map(x=>`<a href="/pest-control/${x.slug}">${esc(x.name)}</a>`).join('')}</div>`:'';})()}
<h2 class="display">What they treat</h2>
<ul class="tags" style="margin-bottom:24px">${tagList(c)}</ul>
<h2 class="display">Similar companies</h2>
<ul class="pest-cos">${related.map(o=>`<li><a href="/companies/${o.slug}">${esc(o.name)}</a><span>${esc(o.city)}</span></li>`).join('')}</ul>
<p><a href="/companies">See all ${companies.length} companies</a></p>
<div class="note">Details come from the company's own website and may change. Check licensing, insurance and pricing directly before hiring. Is this your company? <a href="/for-businesses">Claim or update this listing</a>.</div>
</div>
<div class="sticky">${quoteForm('', 'co-' + c.slug, true)}</div>
</div></section>
<script type="application/ld+json">${JSON.stringify(ld)}</script>` + foot;
}

files['robots.txt'] = 'User-agent: *\nAllow: /\nSitemap: '+SITE+'/sitemap.xml\n';
files['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ['/', ...pests.map(p=>'/'+p.slug), '/companies', ...companies.map(c=>'/companies/'+c.slug), '/pest-control', ...cities.map(c=>'/pest-control/'+c.slug), '/for-businesses', '/privacy', '/terms'].map(u=>`<url><loc>${SITE}${u}</loc></url>`).join('\n') + '\n</urlset>\n';

fs.mkdirSync(path.join(OUT, 'companies'), {recursive: true});
fs.mkdirSync(path.join(OUT, 'pest-control'), {recursive: true});
for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(OUT, name), text);
console.log('built', Object.keys(files).length, 'files');
