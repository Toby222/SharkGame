"use strict";
SharkGame.Upgrades = {
    purchased: [],
    generated: {},

    getUpgradeTable(worldType = world.worldType) {
        if (typeof SharkGame.Upgrades[worldType] !== "object") {
            // This world type doesn't have any special upgrades, so use the default ones.
            // We don't want to generate the same upgrade table multiple times for no reason.
            worldType = "default";
        }
        if (!_.has(SharkGame.Upgrades.generated, worldType)) {
            return (SharkGame.Upgrades.generated[worldType] = SharkGame.Upgrades.generateUpgradeTable(worldType));
        }
        return SharkGame.Upgrades.generated[worldType];
    },

    getUpgradeData(table, upgradeName) {
        if (!table[upgradeName]) {
            return;
        }

        // probably find a way to forego the clonedeep here, but the performance impact seems negligible.
        const data = _.cloneDeep(table[upgradeName]);

        // apply effect of internal calculator aspect if indeed applicable
        // would use getters but there would be too many getters to be reasonable
        let theThing = 150;
        if (SharkGame.Aspects.internalCalculator.level > 1) {
            theThing = 150 * (SharkGame.Aspects.internalCalculator.level - 1) ** 2;
        }

        if (data.cost && data.cost.science && data.cost.science <= theThing) {
            switch (SharkGame.Aspects.internalCalculator.level) {
                case 0:
                    // haha nothing
                    break;
                case 1:
                    data.cost.science *= 0.5;
                    break;
                default:
                    $.each(data.cost, (resource) => {
                        data.cost[resource] *= 0.5;
                    });
            }
        }

        if (cad.upgradePriceModifier !== 1) {
            $.each(data.cost, (resource) => {
                data.cost[resource] *= cad.upgradePriceModifier;
            });
        }

        return data;
    },

    generateUpgradeTable(worldType = world.worldType) {
        /** @type {UpgradeTable} */
        let finalTable = {};
        const defaultUpgrades = SharkGame.MiscUtil.cloneDeep(SharkGame.Upgrades.default);
        if (_.has(SharkGame.Upgrades, worldType)) {
            const worldUpgrades = SharkGame.MiscUtil.cloneDeep(SharkGame.Upgrades[worldType]);
            _.each(Reflect.ownKeys(worldUpgrades), (upgradeName) => {
                if (defaultUpgrades[upgradeName]) {
                    finalTable[upgradeName] = {};
                    const names = Reflect.ownKeys(worldUpgrades[upgradeName]);
                    _.each(names, (theName) => {
                        const descriptor = Object.getOwnPropertyDescriptor(worldUpgrades[upgradeName], theName);
                        Object.defineProperty(finalTable[upgradeName], theName, descriptor);
                    });
                    const defaultNames = Reflect.ownKeys(defaultUpgrades[upgradeName]);
                    _.each(defaultNames, (theName) => {
                        if (!finalTable[upgradeName][theName]) {
                            const descriptor = Object.getOwnPropertyDescriptor(defaultUpgrades[upgradeName], theName);
                            Object.defineProperty(finalTable[upgradeName], theName, descriptor);
                        }
                    });
                } else {
                    finalTable[upgradeName] = worldUpgrades[upgradeName];
                }
            });
        } else {
            finalTable = defaultUpgrades;
        }
        return finalTable;
    },
    default: {
        crystalBite: {
            name: "Crystal Bite-Gear",
            desc: "Bite the crystals we have into something to help biting!",
            researchedMessage: "Weird teeth-wear has been developed, and sharks can now catch fish better as a result.",
            effectDesc: "Sharks are twice as effective with their new biting gear. Turns out they work better outside the mouth!",
            cost: {
                science: 50,
                fish: 100,
                crystal: 5,
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                },
            },
        },
        crystalSpade: {
            name: "Crystal Spades",
            desc: "Fashion strange harness-tools for the rays.",
            researchedMessage: "The rays can now bother the sand more effectively, and dig up more sand now!",
            effectDesc: "Rays are twice as effective with their specially adapted digging tools.",
            cost: {
                science: 50,
                sand: 500,
                crystal: 5,
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                },
            },
        },
        crystalScoop: {
            name: "Crystal Scoops",
            desc: "Design funny looking holdy-things for the crabs!",
            researchedMessage: "Our crabs used to brush aside the sand to look for crystals - now they can scoop it! Scoopy scoop.",
            effectDesc:
                "Crabs are twice as effective at digging for crystals. The crabs are overjoyed to hold these tiny tools with their tiny claws.",
            cost: {
                science: 50,
                crystal: 10,
            },
            effect: {
                incomeMultiplier: {
                    crab: 2,
                },
            },
        },
        crystalContainer: {
            name: "Crystal Containers",
            desc: "Make weird bottle things from the crystals we have. Maybe useful??",
            researchedMessage: "Well, things can go into these containers that aren't water. This makes science easier!",
            effectDesc: "Scientists are twice as effective at making with the science.",
            cost: {
                science: 100,
                crystal: 50,
            },
            effect: {
                incomeMultiplier: {
                    scientist: 2,
                },
            },
        },
        statsDiscovery: {
            name: "Storage Caverns",
            desc: "It's about time to start moving the stores we have to a better place. We've found one but it needs setting up.",
            researchedMessage:
                "All the goods we've acquired are now being stored and itemised in a mostly flooded cavern system. We're organized! Sort of!",
            effectDesc: "By storing things in a centralised location, we now finally have an idea of what we're doing...sort of.",
            cost: {
                science: 150,
            },
            required: {
                upgrades: ["crystalContainer"],
            },
        },
        underwaterChemistry: {
            name: "Underwater Chemistry",
            desc: "With the weird bottles, we can now put things and other things into them and see what happens.",
            researchedMessage: "Well, nothing useful was determined, but if we keep on doing it we make tremendous leaps for science!",
            effectDesc: "Scientists are twice as effective with their new chemical insights.",
            cost: {
                science: 200,
                crystal: 50,
            },
            required: {
                upgrades: ["crystalContainer"],
            },
            effect: {
                incomeMultiplier: {
                    scientist: 2,
                },
            },
        },
        seabedGeology: {
            name: "Seabed Geology",
            desc: "Study the bottom of the ocean to determine the rich, deep, juicy secrets it contains.",
            researchedMessage: "Not only did we find a whole bunch of weird things, the rays found that there was more sand!",
            effectDesc: "Rays are twice as effective with their understanding of the seabed and its varieties of sediment.",
            cost: {
                science: 250,
                sand: 750,
            },
            required: {
                upgrades: ["crystalContainer"],
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                },
            },
        },
        thermalVents: {
            name: "Thermal Vents",
            desc: "Investigate the boiling vents that just seem to keep on heating things up.",
            researchedMessage: "This is a wondrous, unending source of heat! Something good must come from this.",
            effectDesc: "A power source for future technologies has been discovered.",
            cost: {
                science: 300,
                sand: 1000,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
        },
        laserRays: {
            name: "Laser Rays",
            desc: "Using arcane shark mystery science, capture the heat of the vents for use by rays.",
            researchedMessage: "The rays can now be granted gear that will let them fuse sand into crystal! Future!",
            effectDesc: "Laser rays can now be geared up to burn the very sand to glassy crystal.",
            cost: {
                science: 100,
                sand: 5000,
                crystal: 100,
            },
            required: {
                upgrades: ["thermalVents"],
            },
        },
        transmutation: {
            name: "Transmutation",
            desc: "By heating things up and doing science things to them, maybe new things can be made!",
            researchedMessage: "A new form of material has been discovered! It has been named after its discoverer, Dr. Sharkonium.",
            effectDesc: "Enables transmutation of some random junk we have lying around into sharkonium, material of the future.",
            cost: {
                science: 4000,
                crystal: 1500,
                sand: 15000,
            },
            required: {
                upgrades: ["thermalVents", "underwaterChemistry"],
            },
        },
        automation: {
            name: "Automation",
            desc: "Using sharkonium, we can make things to do things so we don't have to do the things!",
            researchedMessage: "Now we don't have to do all the work, machines can do it for us! Future!!",
            effectDesc: "Machines can be built to supplement population duties. This is efficient.",
            cost: {
                science: 3500,
                sharkonium: 250,
            },
            required: {
                upgrades: ["transmutation"],
            },
        },
        engineering: {
            name: "Engineering",
            desc: "The machines sort of suck. Let's make them better by learning how!",
            researchedMessage: "The machines are twice as good now! We've figured out new designs in the process, too!",
            effectDesc: "Machines are twice as effective. Skimmers and auto-transmuters are now possible to create.",
            cost: {
                science: 5000,
                sharkonium: 1750,
            },
            required: {
                upgrades: ["automation"],
                seen: ["fishMachine", "crystalMiner", "sandDigger"],
            },
            effect: {
                incomeMultiplier: {
                    crystalMiner: 2,
                    fishMachine: 2,
                    sandDigger: 2,
                },
            },
        },
        recyclerDiscovery: {
            name: "Recycler",
            desc: "Devise a system of pulverising unwanted resources into a component paste, and reusing them as something else.",
            researchedMessage:
                "Well this thing is frankly terrifying. I wouldn't swim anywhere near the input holes if I were you. Maybe it'll help though!",
            effectDesc: "Allows recycling of materials by virtue of a horrifying mechanical maw that consumes all that ventures near it. Future?",
            cost: {
                science: 75000,
                sharkonium: 25000,
            },
            required: {
                upgrades: ["engineering"],
            },
        },
        iterativeDesign: {
            name: "Iterative Design",
            desc: "The machines are useful, but they could be better. Let's build new ones, from scratch!",
            researchedMessage: "As it turns out, science is about learning from mistakes, or so the scientists say. About their own mistakes.",
            effectDesc: "All shark machines run twice as fast. Again! Scientists are 4 times faster as well.",
            cost: {
                science: 15000,
                sharkonium: 17500,
            },
            required: {
                upgrades: ["engineering"],
            },
            effect: {
                incomeMultiplier: {
                    crystalMiner: 2,
                    fishMachine: 2,
                    sandDigger: 2,
                    autoTransmuter: 2,
                    skimmer: 2,
                    heater: 2,
                    scientist: 4,
                },
            },
        },
        superprocessing: {
            name: "Superprocessing",
            desc: "The recycler wasn't really meant for millions of fish at once. Seeing as that transaction is fairly common, we should probably do something about it.",
            researchedMessage: "Eureka! If we make the big things bigger, and the grinders grindier, we can process way more material at once!",
            effectDesc:
                "The recycler's efficiency only starts dropping at 10 million material inserted at once, instead of 100 thousand. The base efficiency is now 100%.",
            cost: {
                science: 1e6,
                sharkonium: 5e5,
                junk: 1e6,
            },
            required: {
                upgrades: ["iterativeDesign", "recyclerDiscovery"],
            },
        },
        biology: {
            name: "Biology",
            desc: "What is a shark? What is inside a shark, except for large amounts of fish?",
            researchedMessage: "With a new understanding of their own biology, sharks can now specialise in the manufacture of new sharks.",
            effectDesc:
                "Sharks are twice as effective, and nurse sharks can be bought. Did you know shark eggs don't actually form just because a shark wills them to exist?",
            cost: {
                science: 600,
            },
            required: {
                upgrades: ["underwaterChemistry", "agriculture"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                },
            },
        },
        agriculture: {
            name: "Agriculture",
            desc: "The hunter-gatherer lifestyle will only work so well for us. Maybe we should gather these animals in one place and let them grow.",
            researchedMessage: "It is so much easier to get things when they're all in one place. It's like the ocean is our grotto now!",
            effectDesc: "Advances in agriculture will fuel future endeavors. Who knows what we'll do next!",
            cost: {
                science: 500,
                sand: 1500,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
        },
        kelpHorticulture: {
            name: "Kelp Horticulture",
            desc: "Determine what it takes to plant kelp all over the seabed. Maybe this is useful.",
            researchedMessage: "Crab-specific gear has been invented to allow for kelp farming! This is possibly useful.",
            effectDesc: "Crabs can become kelp farmers and grow a living carpet across the bottom of the sea.",
            cost: {
                science: 1500,
                sand: 2000,
            },
            required: {
                upgrades: ["agriculture"],
                resources: ["kelp"],
            },
        },
        xenobiology: {
            name: "Xenobiology",
            desc: "Determine what is with these weird faceless creatures we keep finding.",
            researchedMessage: "Results inconclusive! Further research required. It could be such a benefit for science!",
            effectDesc:
                "Kelp produces sea apples twice as fast. We can dissect sea apples and jellyfish for science. Also, sea apple isn't a fruit. Gross.",
            cost: {
                science: 2000,
            },
            required: {
                upgrades: ["agriculture"],
                resources: ["seaApple", "jellyfish"],
                seen: ["seaApple", "jellyfish"],
            },
            effect: {
                incomeMultiplier: {
                    kelp: 2,
                },
            },
        },
        rayBiology: {
            name: "Ray Biology",
            desc: "Though kindred to the sharks, we know so little about the rays. If only we could fix this. We need to bait a sand trap.",
            researchedMessage:
                "Apparently we could have just asked. We learned how rays make more rays. It's kinda similar to sharks, really, but rays.",
            effectDesc:
                "Rays and laser rays are twice as effective, and ray makers are available. We may never repair the shark-ray relations to their former state after how awkward this whole affair was.",
            cost: {
                science: 1500,
                sand: 10000,
            },
            required: {
                upgrades: ["biology", "laserRays"],
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                    laser: 2,
                },
            },
        },
        crabBiology: {
            name: "Crab Biology",
            desc: "Crabs are a mystery. They keep to themselves and dig up crystals or put down plants. What is even up with that? What ARE crabs??",
            researchedMessage:
                "It turns out crabs are friendly crustaceans that have revealed to the sharks the secrets of crab generation. It involves eggs, or something. Squirmy eggs.",
            effectDesc:
                "Crabs and planter crabs are four and two times as effective, respectively, and crab broods are available. Crabs are alright but they are also sort of terrifying and weird. Good thing they're on our side!",
            cost: {
                science: 8500,
                kelp: 1000,
            },
            required: {
                upgrades: ["biology", "sunObservation"],
                resources: ["crab"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 4,
                    planter: 2,
                },
            },
        },
        sunObservation: {
            name: "Sun Observation",
            desc: "We must determine what is with the weird glare on the surface of the water.",
            researchedMessage: "Shark science has discovered the sun! It has also discovered that looking directly into the sun hurts.",
            effectDesc:
                "Planter crabs are twice as effective. Is a suns worth many fish? We can see a sun, but where is it really? And what is it made of?",
            cost: {
                science: 7500,
            },
            required: {
                upgrades: ["agriculture", "kelpHorticulture"],
            },
            effect: {
                incomeMultiplier: {
                    planter: 2,
                },
            },
        },
        exploration: {
            name: "Exploration",
            desc: "Swim beyond the home seas to see what can be found!",
            researchedMessage: "Found lots of schools of fish! So many different schools! And such untapped sand reserves!",
            effectDesc: "Sharks and rays are twice as effective. Did you know oceans are big? Fascinating!",
            cost: {
                science: 10000,
                fish: 50000,
            },
            required: {
                upgrades: ["sunObservation"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                    ray: 2,
                },
            },
        },
        farExploration: {
            name: "Far Exploration",
            desc: "Explore the vast reaches beyond the home ocean.",
            researchedMessage: "Crystal-rich deposits were found, as well as strange, deep chasms.",
            effectDesc: "Crabs are four times as effective. Did you know oceans are actually even bigger than big? Remarkable!",
            cost: {
                science: 12000,
                fish: 125000,
            },
            required: {
                upgrades: ["exploration"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 4,
                },
            },
        },
        gateDiscovery: {
            name: "Chasm Exploration",
            desc: "A campaign of risky, foolhardy expeditions to the deeps, to find whatever can be found.",
            researchedMessage: "A strange structure was found from clues within the chasms. The cost was great, but the discovery is greater!",
            effectDesc: "Something ancient lurked in the depths.",
            cost: {
                science: 1e6,
                shark: 1000,
                fish: 2500000,
            },
            required: {
                upgrades: ["farExploration"],
            },
        },
    },
    abandoned: {
        // Unless upgrade is defined here, it won't exist on the world
        // hence the empty objects
        crystalBite: {},
        crystalSpade: {},
        crystalContainer: {},
        statsDiscovery: { cost: { science: 75 } },
        underwaterChemistry: {},
        seabedGeology: {},
        thermalVents: {
            cost: {
                science: 500,
                sand: 1000,
            },
        },
        clamScooping: {
            name: "Clam Scooping",
            desc: "We see these things all over the seabed but we can't tell which are clams and which are rocks.",
            researchedMessage:
                "Patient observation has shown that clams and rocks are in fact different and distinct things. Now we won't be scooping up any more rocks!",
            effectDesc: "Clams can be collected like fish.",
            cost: {
                science: 250,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
        },
        laserRays: {
            cost: {
                crystal: 100,
                sand: 2000,
                science: 500,
            },
        },
        transmutation: {
            cost: {
                science: 2500,
                crystal: 1750,
            },
        },
        spongeCollection: {
            name: "Sponge Collection",
            desc: "We can see these things littering the reefs and beds, but only the octopuses know how to collect them without breaking them.",
            researchedMessage:
                "Understanding the fragile nature of sponges and their weird porous texture, we can now collect sponges by not biting so hard.",
            effectDesc: "Sponge can be collected in the same way fish can be.",
            cost: {
                science: 888,
            },
            required: {
                upgrades: ["octopusMethodology"],
            },
        },
        industrialGradeSponge: {
            name: "Industrial-Grade Sponge",
            desc: "Our octopus contacts inform us that sponge is highly useful with a little augmentation. Let's figure this out.",
            researchedMessage:
                "By infusing sponge with processed matter, we have devised spronge, a versatile super-material that kind of freaks us out!",
            effectDesc: "Enables creation of spronge, the backbone... uh... the core material in cephalopod technology.",
            cost: {
                science: 2500,
                sponge: 800,
                junk: 4000,
            },
            required: {
                upgrades: ["recyclerDiscovery", "spongeCollection"],
                seen: ["sponge"],
            },
        },
        automation: { cost: { science: 1750 } },
        environmentalism: {
            name: "Environmentalism",
            desc: "The machines produce what now?! Quick, we need a solution - sponges filter stuff, right?!",
            researchedMessage: "With the right kind of stretching and squishing, we can turn sponges into weird little filter things!",
            effectDesc: "Sponges can be turned into filters to stop the tar from killing us all. Yay!",
            cost: {
                science: 250,
                sponge: 15,
            },
            required: {
                upgrades: ["spongeCollection", "automation"],
            },
        },
        engineering: {
            effectDesc: "Shark machines are twice as effective.",
            effect: {
                incomeBoost: {
                    crystalMiner: 2,
                    fishMachine: 2,
                    sandDigger: 2,
                },
            },
        },
        recyclerDiscovery: {
            effectDesc:
                "Allows recycling of materials by virtue of a horrifying mechanical maw that consumes all that ventures near it. Future? Also, skimmers are now possible to create.",
            cost: {
                science: 6000,
                sharkonium: 2000,
            },
            required: {
                upgrades: ["automation"],
            },
        },
        iterativeDesign: {
            cost: {
                science: 100000,
                sharkonium: 17500,
            },
            effect: {
                incomeBoost: {
                    crystalMiner: 2,
                    fishMachine: 2,
                    sandDigger: 2,
                    skimmer: 2,
                },
                incomeMultiplier: {
                    scientist: 4,
                },
            },
        },
        sprongeBiomimicry: {
            name: "Spronge Biomimicry",
            desc: "The cephalopod school of thought is that a machine that mimics life is a better machine. We don't understand this so well yet.",
            researchedMessage:
                "For machines that mimic life, these things sure put out a lot of pollution. It's sort of alarming. Very alarming, even.",
            effectDesc:
                "We can mimic some of the life-mimicking biotechnology the octopuses use, but it gums up the oceans so quickly. So very dangerous.",
            cost: {
                science: 6000,
                spronge: 200,
            },
            required: {
                upgrades: ["automation", "industrialGradeSponge"],
                resources: ["sponge", "junk"],
                seen: ["spronge"],
            },
        },
        agriculture: {
            researchedMessage:
                "While the tar makes it difficult to pull off, it is so much easier to get things when they're all in one place. It's like the ocean is our grotto now!",
            effectDesc: "Crabs can now specialize in collecting sponge.",
            cost: {
                science: 2000,
                sand: 500,
                sponge: 10,
            },
            required: {
                upgrades: ["seabedGeology", "spongeCollection"],
                seen: ["sponge"],
            },
        },
        biology: {
            cost: {
                science: 2250,
            },
        },
        rayBiology: {
            cost: {
                science: 2400,
                sand: 1600,
            },
            required: {
                upgrades: ["biology", "laserRays"],
            },
        },
        crabBiology: {
            desc: "Crabs are a mystery. They keep to themselves and dig up crystals or pick up sponge. What is even up with that? What ARE crabs??",
            effectDesc:
                "Crabs and sponge collectors are four times as effective, and crab broods are available. Crabs are alright but they are also sort of terrifying and weird. Good thing they're on our side!",
            cost: {
                science: 2700,
                fish: 2500,
            },
            required: {
                upgrades: ["biology"],
                resources: ["crab"],
                seen: ["collector"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 4,
                    collector: 4,
                },
            },
        },
        octopusMethodology: {
            name: "Octopus Methodology",
            desc: "The octopuses claim they know ways to improve their routines and machines.",
            researchedMessage: "We have no idea what thought processes guide these cephalopod allies of ours, but they know how to get results.",
            effectDesc: "Octopuses can specialise in investigation, and octopuses work twice as efficiently.",
            cost: {
                science: 888,
                clam: 888,
            },
            required: {
                upgrades: ["clamScooping"],
                resources: ["octopus"],
                seen: ["octopus"],
            },
            effect: {
                incomeMultiplier: {
                    octopus: 2,
                },
            },
        },
        octalEfficiency: {
            name: "Octal Efficiency",
            desc: "The octopuses wish to further enhance their productivity for collective gain.",
            researchedMessage:
                "The instructions constructed and disseminated by the octopuses are complex and only understood to other octopuses. Head hurts. Something about the number eight.",
            effectDesc: "Octopuses, investigators, and their machines are twice as effective. Find unity in efficiency.",
            cost: {
                science: 8888,
                clam: 88888,
            },
            required: {
                upgrades: ["sprongeBiomimicry"],
                seen: ["clamCollector", "sprongeSmelter", "eggBrooder"],
            },
            effect: {
                incomeMultiplier: {
                    octopus: 2,
                    investigator: 2,
                },
                incomeBoost: {
                    clamCollector: 2,
                    eggBrooder: 2,
                    sprongeSmelter: 2,
                },
            },
        },
        sunObservation: {
            desc: "It's hard to see, but there's a weird glare on the surface of the water, and we need to figure out what it means.",
            effectDesc:
                "Octopus investigators, science sharks, and collector crabs are twice as effective. Is a suns worth many fish? We can see a sun, but where is it really? And what is it made of?",
            cost: {
                science: 22500,
            },
            required: {
                upgrades: ["agriculture"],
            },
            effect: {
                incomeMultiplier: {
                    scientist: 2,
                    investigator: 2,
                    collector: 2,
                },
            },
        },
        exploration: {
            desc: "Venture into open waters to see what can be found!",
            researchedMessage: "Fish, sand, and crystals can be found! Even further out, though, there's something else.",
            effectDesc: "Crabs are 4 times more effective, and collectors are twice as effective...and something was spotted in the distance.",
            cost: {
                science: 30000,
                fish: 30000,
            },
            required: {
                upgrades: ["sunObservation"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 4,
                    collector: 2,
                },
            },
        },
        farExploration: {
            name: "Far Exploration",
            desc: "In the distance lies a bunch of weird structures that sharks have dared not enter...so what happens if we do?",
            researchedMessage:
                "As it turns out, discoveries happen! There are no signs of life, but we found lots of weird machines and a strange gate.",
            effectDesc:
                "Explored the city in the distance and discovered a gate and some weird machines. Octopuses can now specialize in scavenging around the city.",
            cost: {
                science: 75000,
                fish: 75000,
            },
            required: {
                upgrades: ["exploration"],
            },
        },
        superiorSearchAlgorithms: {
            name: "Superior Search Algorithms",
            desc: "Why is finding stuff so hard?!?!",
            researchedMessage:
                "As our octopus bretheren explain, it was hard because we kept telling them to go in circles. They used the word 'inept'.",
            effectDesc:
                "The octopuses have taken control of both scavenging operations and are refusing to listen to our directions. Still, scavengers are 8 times faster and collectors are 4 times faster.",
            cost: {
                science: 88888,
                ancientPart: 88,
            },
            required: {
                upgrades: ["farExploration", "octalEfficiency"],
                seen: ["ancientPart"],
            },
            effect: {
                incomeMultiplier: {
                    scavenger: 8,
                    collector: 4,
                },
            },
        },
        reverseEngineering: {
            name: "Reverse Engineering",
            desc: "What is up with these parts? Why are they shaped like that?!",
            researchedMessage: "Results inconclusive. Further analysis pending.",
            effectDesc: "Ancient parts can be sacrificed for science. Scientists are twice as effective, and investigators are 4 times as effective.",
            cost: {
                science: 150000,
                ancientPart: 350,
            },
            required: {
                upgrades: ["farExploration", "engineering"],
                seen: ["ancientPart"],
            },
            effect: {
                incomeMultiplier: {
                    scientist: 2,
                    investigator: 4,
                },
            },
        },
        highEnergyFusion: {
            name: "High-Energy Fusion",
            desc: "These old parts must have some kind of use! Question is, can we figure it out???",
            researchedMessage: "The secret of high-energy fusion has been unlocked. Scavenge no more. We will do it ourselves.",
            effectDesc:
                "Laser rays can fuse sand to crystal at an absurd rate: 128 times faster! We have figured out how to create more ancient parts by fusing clams and crystals.",
            cost: {
                science: 7500000,
                ancientPart: 1000,
            },
            required: {
                upgrades: ["reverseEngineering", "iterativeDesign", "laserRays"],
            },
            effect: {
                incomeBoost: {
                    laser: 128,
                },
            },
        },
        investigatetions: {
            name: "Investi-gate-tions",
            desc: "Temporarily commit 500 investigators to investigating the gate. Uncover its mysteries in record time!",
            researchedMessage: "Using our reverse-engineering techniques, the investigators have come up with a theory on how to open the gate!",
            effectDesc: "Gate investigated. We think we have a way to open it, but it's not gonna be easy...the mechanism is complicated.",
            cost: {
                science: 4e7,
                investigator: 500,
            },
            required: {
                upgrades: ["reverseEngineering"],
            },
            events: ["abandonedRefundInvestigators"],
        },
        artifactAssembly: {
            name: "Artifact Assembly",
            desc: "Assemble the pieces. Open the gate. We demand it.",
            researchedMessage: "It worked perfectly! Our little controller managed to coax the gate into turning on!",
            effectDesc: "It is done.",
            cost: {
                ancientPart: 400000,
            },
            required: {
                upgrades: ["investigatetions"],
            },
        },
        eightfoldOptimisation: {
            name: "Eightfold Optimisation",
            desc: "Enhance productivity. Optimise. Improve. Improve.",
            researchedMessage: "Peak productivity attained. Maintain course. Maintain efficiency.",
            effectDesc: "Octopuses and their roles, as well as their machines, are all eight times as effective. Optimised.",
            cost: {
                science: 8e7,
            },
            required: {
                upgrades: ["investigatetions", "octalEfficiency"],
            },
            effect: {
                incomeMultiplier: {
                    octopus: 8,
                    investigator: 8,
                    scavenger: 8,
                },
                incomeBoost: {
                    clamCollector: 8,
                    eggBrooder: 8,
                    sprongeSmelter: 8,
                },
            },
        },
        mechanisedAlchemy: {
            name: "Mechanised Alchemy",
            desc: "Better engineering and transmutation processes lead to a refinement of our machines.",
            researchedMessage: "We are blurring the line between science and magic more than ever before!",
            effectDesc:
                "Shark machines are all four times as effective, filters are 8 times as effective. We work better with the machines, not against them.",
            cost: {
                science: 1e8,
            },
            required: {
                upgrades: ["investigatetions", "iterativeDesign"],
            },
            effect: {
                incomeMultiplier: {
                    filter: 8,
                },
                incomeBoost: {
                    fishMachine: 4,
                    crystalMiner: 4,
                    sandDigger: 4,
                    skimmer: 4,
                },
            },
        },
    },
    haven: {
        crystalBite: {},
        crystalSpade: {},
        cetaceanAwareness: {
            name: "Cetacean Awareness",
            desc: "From a distance, it's hard to tell which of us are really sharks or... those other things. We need to figure this out.",
            researchedMessage:
                "Right, so, dolphins have a horizontal tail and sharks have a vertical tail. Also, APPARENTLY, they have warm blood and bigger brains. Jerks.",
            effectDesc: "Dolphins can now be recruited.",
            cost: {
                science: 125,
                coral: 100,
            },
            required: {
                totals: {
                    coral: 75,
                },
            },
        },
        crystalContainer: {},
        statsDiscovery: {},
        underwaterChemistry: {},
        seabedGeology: {
            cost: {
                science: 350,
                sand: 7500,
            },
        },
        agriculture: {
            effectDesc: "Dolphin effectiveness times 2. Discovered agricultural methods. We'll see if this bears fruit.",
            cost: {
                science: 500,
                sand: 10000,
                coral: 100,
            },
            effect: {
                incomeMultiplier: {
                    dolphin: 2,
                },
            },
        },
        coralCollection: {
            name: "Coral Collection",
            desc: "The dolphins keep talking about coral and crystals and pretty artwork. All the time. What??? Why do you care??",
            researchedMessage: "So it's a cultural thing. Fine, collect your coral. See if I care.",
            effectDesc: "Dolphins can now specialize in becoming treasurers.",
            cost: {
                science: 400,
                coral: 250,
            },
            required: {
                upgrades: ["agriculture"],
                seen: ["dolphin"],
            },
        },
        kelpHorticulture: {
            cost: {
                science: 3500,
                sand: 25000,
            },
        },
        xenobiology: {
            effectDesc:
                "We know how to harvest sea apples twice as quickly, and we can dissect sea apples for science. Also, sea apple isn't a fruit.",
            cost: {
                seaApple: 20,
            },
            required: {
                upgrades: ["kelpHorticulture"],
                seen: ["seaApple"],
            },
        },
        dolphinBiology: {
            name: "Dolphin Biology",
            desc: "Do we really have to learn about this? We do? Alright, then.",
            researchedMessage:
                "We managed to offend the dolphins with our questions so much they decided to form their own biological research team.",
            effectDesc:
                "Dolphins are four times as effective but four times a small number is still small. Treasurers are twice as effective too. Also now they can make more dolphins. <em>Hooray.</em>",
            cost: {
                science: 3000,
                coral: 1000,
            },
            required: {
                upgrades: ["biology", "coralCollection"],
                seen: ["treasurer"],
            },
            effect: {
                incomeMultiplier: {
                    dolphin: 4,
                    treasurer: 2,
                },
            },
        },
        biology: {
            cost: {
                science: 2000,
            },
        },
        rayBiology: {
            effectDesc:
                "Rays are four times as effective. We may never repair the shark-ray relations to their former state after how awkward this whole affair was.",
            cost: {
                science: 2250,
                sand: 5000,
            },
            required: {
                upgrades: ["biology"],
            },
            effect: {
                incomeMultiplier: {
                    ray: 4,
                },
            },
        },
        delphineHistory: {
            name: "Delphine History",
            desc: "We keep finding all these flat pieces of kelp washing up in the current. What is with them? Why are they crunchy?!",
            researchedMessage: "A dolphin overheard us talking about it, and they came over and 'read' something from it. What?!",
            effectDesc:
                "All dolphin roles are twice as effective. Discovered the remnants of dolphin civilization in the form of kelp...papyrus. Okay then??",
            cost: {
                science: 25000,
            },
            required: {
                upgrades: ["sunObservation"],
                seen: ["treasurer"],
            },
            effect: {
                incomeMultiplier: {
                    dolphin: 2,
                    biologist: 2,
                    treasurer: 2,
                },
            },
        },
        sunObservation: {
            effectDesc:
                "Planter crabs are four times as effective. Is a suns worth many fish? We can see a sun, but where is it really? And what is it made of?",
            cost: {
                science: 5000,
            },
            required: {
                upgrades: ["kelpHorticulture"],
                seen: ["kelp"],
            },
            effect: {
                incomeMultiplier: {
                    planter: 4,
                },
            },
        },
        crabBiology: {
            name: "Crab Biology",
            desc: "Crabs are a mystery. They keep to themselves and dig up crystals or put down plants. What is even up with that? What ARE crabs??",
            cost: {
                science: 10000,
                kelp: 1000,
            },
            required: {
                upgrades: ["biology", "sunObservation"],
                resources: ["crab"],
            },
        },
        exploration: {
            cost: {
                science: 32500,
                fish: 50000,
            },
        },
        whaleCommunication: {
            name: "Whale Communication",
            desc: "We can hear faint cries in the distance. What is out there?",
            researchedMessage:
                "Okay, 'whales' are out there. They're similar to dolphins, except less rude, and really big. Oh, and, they collect tons of fish.",
            effectDesc: "Whales can now be recruited.",
            cost: {
                fish: 2000000,
            },
            required: {
                upgrades: ["exploration"],
            },
        },
        aquamarineFusion: {
            name: "Aquamarine Fusion",
            desc: "The kelp papyrus things have instructions on how to make some gross thing called delphinium, so now we feel obligated to make it. Are we sure we want to do this?",
            researchedMessage:
                "Using the knowledge gained from the kelp slab things, we've figured out how to make delphinium and now we feel gross.",
            effectDesc: "Enables transmutation of a bunch of junk into delphinium.",
            cost: {
                science: 125000,
                coral: 200000,
                crystal: 150000,
            },
            required: {
                upgrades: ["delphineHistory"],
            },
        },
        dolphinTechnology: {
            name: "Dolphin Technology",
            desc: "Regardless of the material, the machines might be good. Probably not, but we're going to be thorough anyways.",
            researchedMessage:
                "Dolphin technology is pretty ornate. We spent more time figuring out which parts weren't strictly necessary than we did actually building machines!",
            effectDesc: "We've figured out some dolphin machinery. As expected, it's not the best - but it'll have to do.",
            cost: {
                science: 50000,
                delphinium: 15000,
            },
            required: {
                upgrades: ["aquamarineFusion"],
                seen: ["delphinium"],
            },
        },
        /* Equivalent of farExploration.. named differently for unlocks or smth I think? */
        farExploration: {
            name: "Far Exploration",
            desc: "Explore the vast reaches beyond the home ocean, and look for that portal that keeps popping up in dolphin texts.",
            researchedMessage: "Crystal-rich deposits were found, as well as what appears to be the portal of dolphin legend.",
            effectDesc: "Crabs are 4 times as effective, planters 8 times. Did you know oceans are actually even bigger than big? Remarkable!",
            cost: {
                science: 375000,
                fish: 10000000,
            },
            required: {
                upgrades: ["whaleCommunication", "delphineHistory"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 4,
                    planter: 4,
                },
            },
        },
        whaleSong: {
            name: "The Whale Song",
            desc: "The whales claim to know segments of some form of ancient ethereal music that connects worlds. We can collect what they know to piece it together ourselves.",
            researchedMessage: "What we've put together is definitely a song...but something's missing. This can't be the whole thing.",
            effectDesc:
                "Whales are 4 times as effective. The whales have worked with us to put together pieces of an ancient song. We don't think it's everything, though.",
            cost: {
                fish: 500000000,
            },
            required: {
                upgrades: ["whaleCommunication"],
                seen: ["whale"],
            },
            effect: {
                incomeMultiplier: {
                    whale: 4,
                },
            },
        },
        retroactiveRecordkeeping: {
            name: "Retroactive Recordkeeping",
            desc: "We've been sitting on a massive stockpile of these kelp papyrus...things. Maybe we should try organizing them.",
            researchedMessage: "The dolphins were the first to volunteer with helping to organize this stuff. I GUESS we could give them a chance.",
            effectDesc:
                "Scientists are 16 times as effective. Can now assign dolphins as historians who will help catalogue all of the information we have on these kelp things.",
            cost: {
                science: 2000000,
            },
            required: {
                totals: {
                    science: 800000,
                },
                upgrades: ["dolphinTechnology"],
            },
            effect: {
                incomeMultiplier: {
                    scientist: 16,
                },
            },
        },
        imperialDesigns: {
            name: "Imperial Designs",
            desc: "Finally, we've found them! After rummaging through the kelp papyrus for a bit, we came across the original designs for the dolphin machines.",
            researchedMessage:
                "Upon further examination, these suck! These designs will never work! Look, let's show them-- oh. Oh, apparently they do. Huh.",
            effectDesc:
                "Kelp cultivators and crimson combines are 4 times faster, and tireless crafters are four times as efficient. We begrudingly admit their quality is not entirely terrible.",
            cost: {
                science: 7500000,
                delphinium: 250000,
            },
            required: {
                upgrades: ["dolphinTechnology"],
                seen: ["crimsonCombine", "kelpCultivator", "tirelessCrafter"],
            },
            effect: {
                incomeMultiplier: {
                    crimsonCombine: 4,
                    kelpCultivator: 4,
                },
                incomeBoost: {
                    tirelessCrafter: 4,
                },
            },
        },
        ancientAgriculture: {
            name: "Ancient Agriculture",
            desc: "Now that we've got it all in one place, we're finding that a lot of these pages on farming methods are part of an entire book!",
            researchedMessage:
                "We spent so long arguing with the dolphins about minute details that a small group of dolphins and sharks finished sorting it before we even decided on a plan. Oops.",
            effectDesc:
                "Planter crabs times 16, kelp cultivators times 2, all coral income times 4. Nobody has talked about the wasteful argument since it happened...we thought the dolphins would rub it in our faces by now, but they seem totally disinterested.",
            cost: {
                science: 50000000,
                delphinium: 1000000,
            },
            required: {
                upgrades: ["retroactiveRecordkeeping"],
            },
            effect: {
                incomeMultiplier: {
                    planter: 16,
                    kelpCultivator: 2,
                },
                resourceBoost: {
                    coral: 4,
                },
            },
        },
        crystallineConstruction: {
            name: "Crystalline Construction",
            desc: "The dolphins are a bunch of jerks, but maybe we can still learn from one another. Maybe.",
            researchedMessage:
                "By integrating shark science with dolphin design, we've managed to create a superior set of machines. Maybe we work better together than we do apart.",
            effectDesc:
                "All dolphin machines run eight times as fast, except tireless crafters, which are 8 times as efficient. Holy moley! Also, shark science is way more informative now that we have more perspective, so scientists are 16 times faster.",
            cost: {
                science: 500000000,
                delphinium: 1500000,
            },
            required: {
                upgrades: ["retroactiveRecordkeeping", "ancientAgriculture"],
            },
            effect: {
                incomeMultiplier: {
                    kelpCultivator: 8,
                    crimsonCombine: 8,
                    scientist: 16,
                },
                incomeBoost: {
                    tirelessCrafter: 8,
                },
            },
        },
        eternalSong: {
            name: "The Eternal Song",
            desc: "The song of the whales is mentioned in dolphin texts dating back as far as we can find. I think we're onto something.",
            researchedMessage:
                "The song of the whales was only ever half of the composition. The dolphins were the key to completing it. Now we have the pieces.",
            effectDesc:
                "Whales and dolphins and treasurers times 16, biologists times 4. A chorus of whales and dolphins can be assembled to sing the eternal song, but we have no clue what it will do.",
            cost: {
                science: 2000000000,
            },
            required: {
                upgrades: ["whaleSong", "retroactiveRecordkeeping", "farExploration"],
            },
            effect: {
                incomeMultiplier: {
                    whale: 16,
                    dolphin: 16,
                    treasurer: 16,
                    biologist: 4,
                },
            },
        },
    },
    frigid: {
        crystalBite: {
            cost: {
                science: 40,
                fish: 100,
            },
            required: {
                upgrades: ["civilContact"],
            },
        },
        urchinAttraction: {
            name: "Urchin Attraction",
            desc: "We can see these little spiny balls moving around on the ocean floor. What are they? Why are they everywhere?!",
            researchedMessage: "We have made two miraculous discoveries: they're sentient (barely), and they are painful to touch.",
            effectDesc:
                "We've managed to attract the attention of one of the sea urchins, and it's bringing stuff to us. I think it likes us?? Maybe???",
            cost: {
                science: 50,
            },
            required: {
                upgrades: ["civilContact"],
            },
            events: ["frigidAddUrchin"],
        },
        crystalContainer: {
            cost: {
                science: 75,
                crystal: 25,
            },
            required: {
                upgrades: ["civilContact"],
            },
        },
        statsDiscovery: {
            cost: {
                science: 50,
            },
        },
        underwaterChemistry: {
            cost: {
                science: 125,
                crystal: 25,
            },
        },
        seabedGeology: {
            researchedMessage: "Not only did we find a whole bunch of weird things, we found that there was more sand!",
            effectDesc:
                "Urchins gather sand twice as fast. Not that they understand how to do it faster, but that we've shown them better techniques to mimic.",
            cost: {
                science: 200,
                sand: 100,
            },
            required: {
                upgrades: ["urchinAttraction", "crystalContainer"],
            },
            effect: {
                sandMultiplier: {
                    urchin: 2,
                },
            },
        },
        civilContact: {
            name: "Civil Contact",
            desc: "We see a number of strange structures through the gap in the ice. What are we looking at, exactly?",
            researchedMessage: "We visited the structures, and it turns out it's an entire civilization!",
            effectDesc: "Found the squids. They can be enlisted to help catch fish. Also moved to a less frozen place.",
            cost: {
                science: 40,
            },
        },
        teamSpirit: {
            name: "Team Spirit",
            desc: "The squid seem adamant on showing us the way of teamwork, or something.",
            researchedMessage:
                "The squid said something about being efficient and cooperative and blah blah blah. It's a little pretentious, but I GUESS they have a point.",
            effectDesc: "Sharks, crabs, urchins, extraction teams, scientists, and squid production times 2. Go team?",
            cost: {
                science: 3000,
            },
            required: {
                upgrades: ["crabBiology", "squidBiology"],
                seen: ["extractionTeam"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                    crab: 2,
                    squid: 2,
                    urchin: 2,
                    scientist: 2,
                    extractionTeam: 2,
                },
            },
        },
        agriculture: {
            name: "Agriculture",
            desc: "The hunter-gatherer lifestyle seems like the only option, but maybe we could learn something more sustainable?",
            researchedMessage:
                "It sorta worked. We've had to plant kelp all over the place, since the urchins just tear through it if it's all together.",
            effectDesc: "Urchins gather kelp twice as fast. Just kelp. Only the kelp.",
            cost: {
                science: 350,
                sand: 400,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
            effect: {
                kelpMultiplier: {
                    urchin: 2,
                },
            },
        },
        assistedExtraction: {
            name: "Assisted Extraction",
            desc: "Crabs take forever to get crystals. The squid insist that working together will help. I guess it's better than nothing.",
            researchedMessage:
                "A crab can reach places a squid cannot, and a squid can help a crab get around faster. The squid were right, this is great!",
            effectDesc: "We may now organize crabs and squid into teams of 2 to expedite crystal extraction.",
            cost: {
                science: 650,
                kelp: 250,
            },
            required: {
                upgrades: ["agriculture"],
            },
        },
        biology: {
            cost: {
                science: 1000,
            },
            required: {
                upgrades: ["underwaterChemistry", "agriculture"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                },
            },
        },
        squidBiology: {
            name: "Squid Biology",
            desc: "Discover the secrets of squid reproduction.",
            researchedMessage: "",
            effectDesc: "Squid are twice as effective. Squid can now be assigned to breed in a collective.",
            cost: {
                science: 1500,
            },
            required: {
                upgrades: ["biology"],
            },
            effect: {
                incomeMultiplier: {
                    squid: 2,
                },
            },
        },
        crabBiology: {
            cost: {
                science: 2000,
                kelp: 2500,
            },
            required: {
                upgrades: ["biology", "sunObservation"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 2,
                },
            },
        },
        urchinBiology: {
            name: "Urchin Biology",
            desc: "Discover how these little things get so numerous.",
            researchedMessage: "Indirectly, as it turns out. Ew.",
            effectDesc: "Urchins are twice as effective. Urchins can now be assigned to go make more urchins.",
            cost: {
                science: 1750,
                kelp: 750,
            },
            required: {
                upgrades: ["biology"],
            },
            effect: {
                incomeMultiplier: {
                    urchin: 2,
                },
            },
        },
        sunObservation: {
            name: "Sun Observation",
            desc: "We must determine what is with the weird glare on the surface of the water.",
            researchedMessage: "Shark science has discovered the sun! It has also discovered that looking directly into the sun hurts.",
            effectDesc:
                "Urchins collect kelp twice as fast. Is a suns worth many fish? We can see a sun, but where is it really? And what is it made of?",
            cost: {
                science: 1750,
            },
            required: {
                upgrades: ["agriculture"],
            },
            effect: {
                kelpMultiplier: {
                    urchin: 2,
                },
            },
        },
        exploration: {
            name: "Exploration",
            desc: "Swim beyond the home seas to see what can be found!",
            researchedMessage: "Found lots of fish, but also a giant wall of cracked ice. It's like a bubble around us as far as we can see!",
            effectDesc: "Sharks are twice as effective, squids are twice as effective. Did you know oceans are big? Fascinating!",
            cost: {
                science: 6500,
                fish: 25000,
            },
            required: {
                upgrades: ["sunObservation"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                    squid: 2,
                },
            },
        },
        glacialNavigation: {
            name: "Glacial Navigation",
            desc: "Explore the icebergs that lie beyond the warmth. Maybe we can learn something useful?",
            researchedMessage:
                "Exploring the icebergs yielded...more icebergs. It's a cold world out there, but there are untapped crystal reserves at the border.",
            effectDesc: "Extraction teams are four times as effective thanks to newly-discovered crystal deposits.",
            cost: {
                science: 8000,
                fish: 90000,
            },
            required: {
                upgrades: ["exploration"],
            },
            effect: {
                incomeMultiplier: {
                    extractionTeam: 4,
                },
            },
        },
        transmutation: {
            name: "Transmutation",
            desc: "By heating things up and doing science things to them, maybe new things can be made!",
            researchedMessage: "A new form of material has been discovered! It has been named after its discoverer, Dr. Sharkonium.",
            effectDesc: "Enables transmutation of some random junk we have lying around into sharkonium, material of the future.",
            cost: {
                science: 3500,
                crystal: 1000,
                sand: 10000,
            },
            required: {
                upgrades: ["underwaterChemistry", "seabedGeology"],
            },
        },
        automation: {
            name: "Automation",
            desc: "Using sharkonium, we can make things to do things so we don't have to do the things!",
            researchedMessage: "Now we don't have to do all the work, machines can do it for us! Future!!",
            effectDesc: "Machines can be built to supplement population duties. This is efficient.",
            cost: {
                science: 10000,
                sharkonium: 4000,
            },
            required: {
                upgrades: ["transmutation"],
            },
        },
        internalInvestigation: {
            name: "Internal Investigation",
            desc: "There's something up with that big machine. Why is it there? What does it do? Why is there a gate attached to it?",
            researchedMessage:
                "When we went to tamper with the machine, we found a secret hatch. It leads to a massive underground complex beneath the village!",
            effectDesc: "We accidentally discovered the underground complex. The squid do not seem to know we have stumbled upon it.",
            cost: {
                science: 35000,
            },
            required: {
                upgrades: ["automation"],
                seen: ["fishMachine", "crystalMiner", "sandDigger"],
            },
        },
        artificialHeating: {
            name: "Artificial Heating",
            desc: "Okay, seriously, I'm getting real sick of being cold all the time! How do we heat stuff up?",
            researchedMessage: "With machines, of course! And copious amounts of kelp for power. Don't ask.",
            effectDesc: "Developed artificial heating machines to battle the ice.",
            cost: {
                science: 20000,
                kelp: 250000,
            },
            required: {
                upgrades: ["automation"],
                seen: ["fishMachine", "crystalMiner", "sandDigger"],
            },
        },
        engineering: {
            name: "Engineering",
            desc: "The machines sort of suck. Let's make them better by learning how!",
            researchedMessage: "The machines are twice as good now! We've figured out new designs in the process, too!",
            effectDesc: "Machines are twice as effective. Auto-transmuters are now possible to create.",
            cost: {
                science: 55000,
                sharkonium: 10000,
            },
            required: {
                upgrades: ["automation"],
            },
            effect: {
                incomeMultiplier: {
                    crystalMiner: 2,
                    fishMachine: 2,
                    sandDigger: 2,
                },
                heaterMultiplier: {
                    heater: 2,
                },
            },
        },
        recyclerDiscovery: {
            name: "Recycler",
            desc: "Devise a system of pulverising unwanted resources into a component paste, and reusing them as something else.",
            researchedMessage:
                "Well this thing is frankly terrifying. I wouldn't swim anywhere near the input holes if I were you. Maybe it'll help though!",
            effectDesc: "Allows recycling of materials by virtue of a horrifying mechanical maw that consumes all that ventures near it. Future?",
            cost: {
                science: 180000,
                sharkonium: 40000,
            },
            required: {
                upgrades: ["engineering"],
            },
        },
        iterativeDesign: {
            name: "Iterative Design",
            desc: "The machines are useful, but they could be better. Let's build new ones, from scratch!",
            researchedMessage: "As it turns out, science is about learning from mistakes, or so the scientists say. About their own mistakes.",
            effectDesc: "Scientists are 4 times as effective, and all shark machines run twice as fast. Again!",
            cost: {
                science: 350000,
                sharkonium: 75000,
            },
            required: {
                upgrades: ["engineering"],
            },
            effect: {
                incomeMultiplier: {
                    crystalMiner: 2,
                    fishMachine: 2,
                    sandDigger: 2,
                    autoTransmuter: 2,
                    scientist: 4,
                },
                heaterMultiplier: {
                    heater: 2,
                },
            },
        },
        superprocessing: {
            name: "Superprocessing",
            desc: "The recycler wasn't really meant for millions of fish at once. Seeing as that transaction is fairly common, we should probably do something about it.",
            researchedMessage: "Eureka! If we make the big things bigger, and the grinders grindier, we can process way more material at once!",
            effectDesc:
                "The recycler's efficiency only starts dropping at 10 million material inserted at once, instead of 100 thousand. The base efficiency is now 100%.",
            cost: {
                science: 4e6,
                sharkonium: 250000,
                junk: 1e6,
            },
            required: {
                upgrades: ["iterativeDesign", "recyclerDiscovery"],
            },
        },
        creatureCoalition: {
            name: "Creature Coalition",
            desc: "Everyone feels it; the cold eats at us all. The squid are right, we have to cooperate to make progress.",
            researchedMessage:
                "Had a sort of group huddle to decide our plan. The squid had some sort of motivational speech prepared or something, and it seems to have lifted the frenzy's spirits.",
            effectDesc: "Sharks and crabs x8. Urchins, squids, extraction teams and scientists x4. Go team!",
            cost: {
                science: 1250000,
            },
            required: {
                upgrades: ["internalInquiry"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 8,
                    crab: 8,
                    urchin: 4,
                    squid: 4,
                    scientist: 4,
                    extractionTeam: 4,
                },
            },
        },
        internalExpedition: {
            name: "Internal Expedition",
            desc: "We have the resources to launch a secret expedition into the machine. Its secrets must be known.",
            researchedMessage: "The expedition went well, but on the way out, a squid noticed us leaving the machine. I guess the jig is up.",
            effectDesc:
                "Scientists are twice as effective. Discovered little more than endless hallways of unrecognizable text and rooms filled with incomprehensible control schemes.",
            cost: {
                science: 100000,
            },
            effect: {
                incomeMultiplier: {
                    scientist: 2,
                },
            },
            required: {
                upgrades: ["internalInvestigation"],
            },
        },
        internalInquiry: {
            name: "Internal Inquiry",
            desc: "We haven't spoken to the squid about what happened. Maybe we should say something.",
            researchedMessage:
                "They're not mad, just disappointed. If we wanted to explore it, we could have just asked. They know how to operate it, but not how the technology works.",
            effectDesc:
                "Squid and collectives x2, extraction teams x4. Reconciled with the squids. They told us what they know about the machine's operation.",
            cost: {
                science: 250000,
            },
            effect: {
                incomeMultiplier: {
                    squid: 2,
                    extractionTeam: 4,
                    collective: 2,
                },
            },
            required: {
                upgrades: ["internalExpedition", "engineering"],
            },
        },
        rapidRecharging: {
            name: "Rapid Recharging",
            desc: "The squid have provided us with a dead battery. We can reverse-engineer it to create a new one.",
            researchedMessage:
                "A wave of heat washes over you as the battery is inserted. The ice around the village quickly vaporizes, and like magic, a giant bubble is carved in the surrounding glaciers.",
            effectDesc: "Battery has been replaced. All the nearby ice has melted and we can now begin using the gate.",
            cost: {
                science: 3250000,
                sharkonium: 250000,
            },
            required: {
                upgrades: ["internalInquiry", "iterativeDesign"],
            },
        },
    },
    shrouded: {
        crystalBite: {},
        crystalSpade: {},
        crystalContainer: {},
        statsDiscovery: {},
        underwaterChemistry: {
            cost: {
                science: 250,
                crystal: 50,
            },
        },
        seabedGeology: {
            name: "Seabed Geology",
            desc: "Find the ocean floor once and for all. No more bottomless-sea-diving shenanigans.",
            researchedMessage:
                "Not only did we actually figure out where the floor is, we met the weird wiggly creatures! They apologized for their earlier hesitance. Something about sharks and eating.",
            effectDesc: "Rays gather sand twice as fast now that we...know where the sand is, and eels can be recruited into the frenzy.",
            cost: {
                science: 400,
                sand: 750,
            },
            required: {
                upgrades: ["crystalContainer"],
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                },
            },
        },
        thermalVents: {
            cost: {
                science: 600,
                sand: 1000,
            },
        },
        agriculture: {
            name: "Agriculture",
            desc: "The hunter-gatherer lifestyle will only work so well for us. Maybe we should gather these animals in one place and let them grow.",
            researchedMessage: "It is so much easier to get things when they're all in one place. It's like the ocean is our grotto now!",
            effectDesc: "Advances in agriculture will fuel future endeavors. Who knows what we'll do next!",
            cost: {
                science: 700,
                sand: 1000,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
        },
        jellyfishHunting: {
            name: "Jellyfish Hunting",
            desc: "Jellyfish are plenty in these blackened waters, but our attempts to catch them is met only with pain. We need better tactics.",
            researchedMessage: "The trick to catching jellyfish is caution and avoiding the stinging tendrils. They burn. Oh, they burn.",
            effectDesc: "Jellyfish can be caught like fish. Hey, a fish is a fish, right?",
            cost: {
                science: 750,
            },
            required: {
                upgrades: ["agriculture"],
            },
        },
        jellyDiving: {
            name: "Jelly Diving",
            desc: "It's only natural to get sick of getting jellyfish yourself. Solution: make someone else do it!",
            researchedMessage: "Huzzah, the divers now collect jellyfish! They're- ooh. Oh, boy. That must have hurt.",
            effectDesc: "Shark divers now sometimes collect jellyfish. Here's hoping it's worth the trouble.",
            cost: {
                science: 1000,
                jellyfish: 20,
            },
            required: {
                upgrades: ["jellyfishHunting"],
                seen: ["jellyfish"],
            },
            effect: {
                addJellyIncome: {
                    diver: 0.05,
                },
            },
        },
        biology: {
            name: "Biology",
            desc: "What is a shark? What is inside a shark, except for large amounts of fish?",
            researchedMessage: "With a new understanding of their own biology, sharks can now specialise in the manufacture of new sharks.",
            effectDesc:
                "Sharks are twice as effective, and nurse sharks can be bought. Did you know shark eggs don't actually form just because a shark wills them to exist?",
            cost: {
                science: 1750,
            },
            required: {
                upgrades: ["underwaterChemistry", "agriculture"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                },
            },
        },
        rayBiology: {
            name: "Ray Biology",
            desc: "Though kindred to the sharks, we know so little about the rays. If only we could fix this. We need to bait a sand trap.",
            researchedMessage:
                "Apparently we could have just asked. We learned how rays make more rays. It's kinda similar to sharks, really, but rays.",
            effectDesc:
                "Rays are twice as effective, and ray makers are available. We may never repair the shark-ray relations to their former state after how awkward this whole affair was.",
            cost: {
                science: 2000,
            },
            required: {
                upgrades: ["biology"],
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                },
            },
        },
        eelHabitats: {
            name: "Eel Habitats",
            desc: "So we've seen the eels darting in and out of holes in the ground. We're not really sure what's up with that.",
            researchedMessage:
                "After some somewhat one-sided discussion with the eels on the nature of eel pits and crucial safety and security in the form of seabed holes, we understand...maybe.",
            effectDesc: "Eels are twice as effective now we know how they prefer to live. Also, they can now breed in pits, or something.",
            cost: {
                science: 2250,
            },
            required: {
                upgrades: ["biology"],
                resources: ["eel"],
                seen: ["eel"],
            },
            effect: {
                incomeMultiplier: {
                    eel: 2,
                },
            },
        },
        xenobiology: {
            name: "Xenobiology",
            desc: "Determine what is with these weird faceless creatures we keep finding.",
            researchedMessage: "Results inconclusive! Further research required. It could be such a benefit for science!",
            effectDesc: "We can dissect jellyfish for science. Gross.",
            cost: {
                science: 3250,
                jellyfish: 500,
            },
            required: {
                upgrades: ["jellyfishHunting", "biology"],
                seen: ["jellyfish"],
            },
            effect: {
                resourceBoost: {
                    jellyfish: 2,
                },
            },
        },
        creviceContemplation: {
            name: "Crevice Contemplation",
            desc: "What's in the holes that the eels dig? Why do they make them? How DOES an eel pit work?",
            researchedMessage:
                "All of our questions and more were answered by the antsy eels. We didn't need to know that much. Thanks, though, I guess??",
            effectDesc:
                "Eels are twice as effective, and so are eel pits. We learned some things we'd rather not have, but I guess they were just trying to help. I guess.",
            cost: {
                science: 7500,
            },
            required: {
                upgrades: ["eelHabitats"],
                seen: ["pit"],
            },
            effect: {
                incomeMultiplier: {
                    eel: 2,
                    pit: 2,
                },
            },
        },
        transmutation: {
            name: "Transmutation",
            desc: "By heating things up and doing science things to them, maybe new things can be made!",
            researchedMessage: "A new form of material has been discovered! It has been named after its discoverer, Dr. Sharkonium.",
            effectDesc: "Enables transmutation of some random junk we have lying around into sharkonium, material of the future.",
            cost: {
                science: 10000,
                crystal: 1000,
                sand: 25000,
            },
            required: {
                upgrades: ["thermalVents"],
            },
        },
        automation: {
            name: "Automation",
            desc: "Using sharkonium, we can make things to do things so we don't have to do the things!",
            researchedMessage: "Now we don't have to do all the work, machines can do it for us! Future!!",
            effectDesc: "Machines can be built to supplement population duties. This is efficient.",
            cost: {
                sharkonium: 1000,
            },
            required: {
                upgrades: ["transmutation"],
            },
        },
        exploration: {
            name: "Exploration",
            desc: "Swim beyond the home seas to see what can be found!",
            researchedMessage: "Found lots of schools of fish, and so much sand! We also stumbled upon some gigantic chasms in the seafloor!",
            effectDesc: "Sharks and rays and divers are twice as effective. Did you know oceans are big? Fascinating!",
            cost: {
                science: 22500,
                fish: 15000,
            },
            required: {
                upgrades: ["xenobiology"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                    ray: 2,
                    diver: 2,
                },
            },
        },
        engineering: {
            name: "Engineering",
            desc: "The machines sort of suck. Let's make them better by learning how!",
            researchedMessage: "The machines are twice as good now! We've figured out new designs in the process, too!",
            effectDesc: "Machines are twice as effective.",
            cost: {
                science: 30000,
                sharkonium: 10000,
            },
            required: {
                upgrades: ["automation"],
                seen: ["fishMachine", "crystalMiner", "sandDigger"],
            },
            effect: {
                incomeMultiplier: {
                    crystalMiner: 2,
                    fishMachine: 2,
                    sandDigger: 2,
                },
            },
        },
        chimaeraReunification: {
            name: "Chimaera Reunification",
            desc: "What are those things? Why do they look like sharks? Are they sharks? They're probably sharks. We should go say hi.",
            researchedMessage: "Yeah, they're sharks alright. Sort of. Like, they're close enough! Most say they're glad to see us.",
            effectDesc: "Chimaeras can be recruited. We sharks should stick together!",
            cost: {
                science: 45000,
                jellyfish: 2500,
            },
            required: {
                upgrades: ["exploration"],
                seen: ["jellyfish"],
            },
        },
        shroudedChasmExploration: {
            name: "Chasm Exploration",
            desc: "The chimaeras say they can help us navigate the chasms. With their help, we could throw together an expedition and see what's down there.",
            researchedMessage:
                "The dive team is back, and...we have no idea what we have here! Seriously! Even the chimaeras don't know what these are.",
            effectDesc: "Chimaeras find jellyfish twice as fast. We found some weird artifact thingies, but we don't know what's up with them.",
            cost: {
                science: 125000,
                fish: 1500000,
            },
            required: {
                upgrades: ["chimaeraReunification"],
                seen: ["chimaera"],
            },
            effect: {
                incomeMultiplier: {
                    chimaera: 2,
                    diver: 2,
                },
            },
        },
        iterativeDesign: {
            name: "Iterative Design",
            desc: "The machines are useful, but they could be better. Let's build new ones, from scratch!",
            researchedMessage: "As it turns out, science is about learning from mistakes, or so the scientists say. About their own mistakes.",
            effectDesc: "All shark machines run twice as fast. Again! Scientists are 4 times faster as well.",
            cost: {
                science: 275000,
                sharkonium: 27500,
            },
            required: {
                upgrades: ["engineering"],
            },
            effect: {
                incomeMultiplier: {
                    crystalMiner: 2,
                    fishMachine: 2,
                    sandDigger: 2,
                    scientist: 4,
                },
            },
        },
        recyclerDiscovery: {
            name: "Recycler",
            desc: "Devise a system of pulverising unwanted resources into a component paste, and reusing them as something else.",
            researchedMessage:
                "Well this thing is frankly terrifying. I wouldn't swim anywhere near the input holes if I were you. Maybe it'll help though!",
            effectDesc: "Allows recycling of materials by virtue of a horrifying mechanical maw that consumes all that ventures near it. Future?",
            cost: {
                science: 500000,
                sharkonium: 50000,
            },
            required: {
                upgrades: ["engineering"],
            },
        },
        abyssalEnigmas: {
            name: "Abyssal Enigmas",
            desc: "The chimaeras have returned from the deeper oceans with artifacts we can't explain. The chimaera don't seem bothered, but we need to work together to understand them.",
            researchedMessage:
                "From what little we have, we can tell that these all go together somehow; they're all part of something bigger... We need to find more of them!",
            effectDesc:
                "Chimaeras are twice as effective, and can now be assigned to explore the chasms for more of these...you know what, let's call them 'arcana'. If we get enough of them together, maybe we could learn their original purpose?",
            cost: {
                science: 2500000,
                jellyfish: 100000,
            },
            required: {
                upgrades: ["shroudedChasmExploration"],
            },
            effect: {
                incomeMultiplier: {
                    chimaera: 2,
                },
            },
        },
        arcaneSifting: {
            name: "Arcane Sifting",
            desc: "An eel just came back with a tiny piece of arcana-looking rubble, excitedly yelling about how they found it in the sand. Are we onto something here?",
            researchedMessage: "Eels tasked with sifting through the sand have come back with even more arcana. We should keep this up!",
            effectDesc: "Can train eels to sift through sand in search of arcana.",
            cost: {
                sand: 5000000,
                arcana: 40,
            },
            required: {
                upgrades: ["shroudedChasmExploration"],
                seen: ["arcana"],
            },
        },
        arcaneStudy: {
            name: "Arcane Study",
            desc: "We see some rays staring curiously at our collection of arcana. Where have I seen this before?",
            researchedMessage: "The scientists have helped to teach the rays in the ways of their study. Our understanding grows ever stronger.",
            effectDesc:
                "Rays can be trained in the ways of science, becoming scholars and studying arcana to better our understanding of it. Their sudden interest is rather uncanny to us.",
            cost: {
                science: 2000000,
                arcana: 200,
            },
            required: {
                upgrades: ["shroudedChasmExploration"],
                seen: ["arcana"],
            },
        },
        arcaneCompass: {
            name: "Arcane Compass",
            desc: "The thinnest, straightest shards of arcana have been observed to rotate toward a common direction when left undisturbed. What are they pointing to?",
            researchedMessage:
                "We placed some shards in a clear box and let them point us around for a while. They led us straight to a dilapidated gate.",
            effectDesc:
                "All arcana gains x2. We've since learned to use the arcana for other navigational tasks, which makes exploring for them more efficient.",
            cost: {
                arcana: 750,
            },
            required: {
                upgrades: ["arcaneStudy"],
                seen: ["scholar"],
            },
            effect: {
                resourceBoost: {
                    arcana: 2,
                },
            },
        },
        chimaeraMysticism: {
            name: "Chimaera Mysticism",
            desc: "We know the chimaeras, but we don't know them very well. They keep speaking to us like we never have any questions. We do!",
            researchedMessage:
                "We finally confronted the chimaeras about our lack of understanding. Right after we said it, there was this awkward silence, and then they started talking pretty clearly. What was that all about?",
            effectDesc:
                "Chimaeras and chimaera explorers are twice as effective now that we can actually talk to them. They've since been a lot less enthusiastic to work with us. What's with them?",
            cost: {
                science: 7500000,
                jellyfish: 150000,
            },
            required: {
                upgrades: ["arcaneCompass"],
            },
            effect: {
                incomeMultiplier: {
                    chimaera: 2,
                    explorer: 2,
                },
            },
        },
        bioelectricity: {
            name: "Bioelectricity",
            desc: "Further study has revealed arcana to be electrically conductive. They're too brittle to build circuits, but the eels have another idea...",
            researchedMessage: "The eels have developed a tool to pump bioelectricity directly into machines! Brilliant!",
            effectDesc: "Machines are four times as effective. Eel-harnessed energy is weird, but practical.",
            cost: {
                sharkonium: 200000,
                arcana: 2000,
            },
            required: {
                upgrades: ["arcaneCompass", "iterativeDesign"],
            },
            effect: {
                incomeMultiplier: {
                    fishMachine: 4,
                    sandDigger: 4,
                    crystalMiner: 4,
                },
            },
        },
        arcaneSacrifice: {
            name: "Arcane Sacrifice",
            desc: "Further study has revealed arcana to be shards of a sort of huge, abstract battery for...something. If harnessed, this could change everything.",
            researchedMessage:
                "It turns out that the energy within arcana is violently released when shattered. If we do it just right, then we reap all the benefits.",
            effectDesc: "Arcana can now be shattered, sacrificing them for the greater good.",
            cost: {
                arcana: 10000,
            },
            required: {
                upgrades: ["arcaneCompass"],
            },
        },
        superprocessing: {
            name: "Superprocessing",
            desc: "The recycler wasn't really meant for millions of fish at once. Seeing as that transaction is fairly common, we should probably do something about it.",
            researchedMessage: "Eureka! If we make the big things bigger, and the grinders grindier, we can process way more material at once!",
            effectDesc:
                "The recycler's efficiency only starts dropping at 10 million material inserted at once, instead of 100 thousand. The base efficiency is now 100%.",
            cost: {
                science: 10000000,
                sharkonium: 2e6,
                junk: 1e7,
            },
            required: {
                upgrades: ["bioelectricity", "recyclerDiscovery"],
            },
        },
        ancestralRecall: {
            name: "Ancestral Recall",
            desc: "The sharks and rays, and even chimaeras, know we share some features among ourselves. Using the strange tales passed down by chimaeras, let's piece together the puzzle.",
            researchedMessage:
                "These tales speak plainly about a frenzy not unlike our own. It's said that what came of it was glorious, but all of the specifics have been lost to time, it seems.",
            effectDesc:
                "Sharks, rays and chimaeras, and their roles, are all four times as effective. Except divers. They're 16 times as effective. We have had a glorious past. Now, on to a glorious future.",
            cost: {
                science: 2e7,
            },
            required: {
                upgrades: ["arcaneSacrifice"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 4,
                    diver: 16,
                    scientist: 4,
                    nurse: 4,
                    ray: 4,
                    maker: 4,
                    chimaera: 4,
                    explorer: 4,
                },
            },
        },
        arcaneHeart: {
            name: "Arcane Heart",
            desc: "The eels aren't really venturing outward like the rest of us; they stick near their holes. If we can show them their own potential, maybe they'll a little act differently.",
            researchedMessage:
                "Piecing together what little we know from eels and chimaeras, we've managed to locate an undiscovered network of subterranian eel tunnels. Within it are the crumbled remains of an ancient industrial city, one that must have housed millions.",
            effectDesc:
                "Eels and their roles four times as effective. As word of the ancient ruins spread, the eels began to talk and act differently. It wasn't long before they started to join our expeditions en masse.",
            cost: {
                science: 4e7,
            },
            required: {
                upgrades: ["arcaneSacrifice", "bioelectricity"],
                resources: ["eel"],
            },
            effect: {
                incomeMultiplier: {
                    eel: 4,
                    pit: 4,
                    sifter: 4,
                },
            },
        },
        arcaneActivation: {
            name: "Arcane Activation",
            desc: "The gate beckons.",
            researchedMessage:
                "The power of the arcana flashes away in a blinding light as it is smashed. When we opened our eyes again, the gate was finally alive.",
            effectDesc: "...",
            cost: {
                science: 2e10,
                arcana: 1000000,
            },
            required: {
                upgrades: ["arcaneSacrifice"],
            },
        },
    },
    marine: {
        crystalBite: {
            name: "Crystal Bite-Gear",
            desc: "Bite the crystals we have into something to help biting!",
            researchedMessage: "Weird teeth-wear has been developed, and sharks can now catch fish better as a result.",
            effectDesc: "Sharks are twice as effective with their new biting gear. Turns out they work better outside the mouth!",
            cost: {
                science: 50,
                fish: 10,
                crystal: 5,
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                },
            },
        },
        crystalSpade: {
            name: "Crystal Spades",
            desc: "Fashion strange harness-tools for the rays.",
            researchedMessage: "The rays can now bother the sand more effectively, and dig up more sand now!",
            effectDesc: "Rays are twice as effective with their specially adapted digging tools.",
            cost: {
                science: 50,
                sand: 20,
                crystal: 5,
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                },
            },
        },
        crystalContainer: {
            name: "Crystal Containers",
            desc: "Make weird bottle things from the crystals we have. Maybe useful??",
            researchedMessage: "Well, things can go into these containers that aren't water. This makes science easier!",
            effectDesc: "Scientists are twice as effective at making with the science.",
            cost: {
                science: 100,
                crystal: 50,
            },
            effect: {
                incomeMultiplier: {
                    scientist: 2,
                },
            },
        },
        statsDiscovery: {
            name: "Storage Caverns",
            desc: "It's about time to start moving the stores we have to a better place. We've found one but it needs setting up.",
            researchedMessage:
                "All the goods we've acquired are now being stored and itemised in a mostly flooded cavern system. We're organized! Sort of!",
            effectDesc: "By storing things in a centralised location, we now finally have an idea of what we're doing...sort of.",
            cost: {
                science: 150,
            },
            required: {
                upgrades: ["crystalContainer"],
            },
        },
        seabedGeology: {
            name: "Seabed Geology",
            desc: "Study the bottom of the ocean to determine the rich, deep, juicy secrets it contains.",
            researchedMessage: "Not only did we find a whole bunch of weird things, the rays found that there was more sand!",
            effectDesc: "Rays are twice as effective with their understanding of the seabed and its varieties of sediment.",
            cost: {
                science: 300,
                sand: 250,
            },
            required: {
                upgrades: ["crystalContainer"],
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                },
            },
        },
        underwaterChemistry: {
            name: "Underwater Chemistry",
            desc: "With the weird bottles, we can now put things and other things into them and see what happens.",
            researchedMessage: "Well, nothing useful was determined, but if we keep on doing it we make tremendous leaps for science!",
            effectDesc: "Scientists are twice as effective with their new chemical insights.",
            cost: {
                science: 450,
                crystal: 50,
            },
            required: {
                upgrades: ["crystalContainer"],
            },
            effect: {
                incomeMultiplier: {
                    scientist: 2,
                },
            },
        },
        clamScooping: {
            name: "Clam Scooping",
            desc: "We see these things all over the seabed but we can't tell which are clams and which are rocks.",
            researchedMessage:
                "Patient observation has shown that clams and rocks are in fact different and distinct things. Now we won't be scooping up any more rocks!",
            effectDesc: "Clams can be collected like fish.",
            cost: {
                science: 750,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
        },
        thermalVents: {
            name: "Thermal Vents",
            desc: "Investigate the boiling vents that just seem to keep on heating things up.",
            researchedMessage: "This is a wondrous, unending source of heat! Something good must come from this.",
            effectDesc: "A power source for future technologies has been discovered.",
            cost: {
                science: 1500,
                sand: 1000,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
        },
        pearlConversion: {
            name: "Pearl Conversion",
            desc: "We sometimes find these shiny things inside of clams. The lobsters say they can use them?",
            researchedMessage:
                "Well, we can transmute what are called 'pearls' into crystals now, though we also need the rest of the clam, too. (yes, the entire clam)",
            effectDesc:
                "We can turn clams into crystals using the 'pearls' inside them as a focus. Maybe one day we won't need to use the whole clam.",
            cost: {
                science: 2000,
                clam: 500,
                crystal: 100,
            },
            required: {
                upgrades: ["thermalVents"],
                seen: ["lobster"],
            },
        },
        agriculture: {
            name: "Agriculture",
            desc: "The hunter-gatherer lifestyle will only work so well for us. Maybe we should gather these animals in one place and let them grow.",
            researchedMessage: "It is so much easier to get things when they're all in one place. It's like the ocean is our grotto now!",
            effectDesc: "Advances in agriculture will fuel future endeavors. Who knows what we'll do next!",
            cost: {
                science: 4250,
                sand: 10000,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
        },
        biology: {
            name: "Biology",
            desc: "What is a shark? What is inside a shark, except for large amounts of fish?",
            researchedMessage: "With a new understanding of their own biology, sharks can now specialise in the manufacture of new sharks.",
            effectDesc:
                "Sharks are twice as effective, and nurse sharks can be bought. Did you know shark eggs don't actually form just because a shark wills them to exist?",
            cost: {
                science: 2500,
            },
            required: {
                upgrades: ["underwaterChemistry", "agriculture"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                },
            },
        },
        crustaceanBiology: {
            name: "Crustacean Biology",
            desc: "These strange creatures related to crabs require further investigation...what's an exoskeleton?",
            researchedMessage: "We've figured out how these shellfish function. There's far too many limbs involved.",
            effectDesc:
                "Lobsters are twice as effective. Lobsters can now gather other things or cover themselves in shiny eggs, also called 'berries'. What's a berry?",
            cost: {
                science: 2500,
                clam: 1000,
            },
            required: {
                upgrades: ["biology"],
            },
            effect: {
                incomeMultiplier: {
                    lobster: 2,
                },
            },
        },
        sunObservation: {
            name: "Sun Observation",
            desc: "We must determine what is with the weird glare on the surface of the water.",
            researchedMessage: "Shark science has discovered the sun! It has also discovered that looking directly into the sun hurts.",
            effectDesc: "",
            cost: {
                science: 5000,
            },
            required: {
                upgrades: ["agriculture"],
            },
        },
        kelpHorticulture: {
            name: "Kelp Horticulture",
            desc: "Determine what it takes to plant kelp all over the seabed. Maybe this is useful.",
            researchedMessage: "Crab-specific gear has been invented to allow for kelp farming! This is possibly useful.",
            effectDesc: "Crabs can become kelp farmers and grow a living carpet across the bottom of the sea.",
            cost: {
                science: 1000,
                sand: 5000,
            },
            required: {
                upgrades: ["sunObservation"],
            },
        },
        xenobiology: {
            name: "Xenobiology",
            desc: "Determine what is with these weird faceless creatures we keep finding.",
            researchedMessage: "Results inconclusive! Further research required. It could be such a benefit for science!",
            effectDesc:
                "Kelp produces sea apples twice as fast. We can dissect sea apples and jellyfish for science. Also, sea apple isn't a fruit. Gross.",
            cost: {
                seaApple: 25,
            },
            required: {
                upgrades: ["kelpHorticulture"],
                seen: ["seaApple"],
            },
            effect: {
                incomeMultiplier: {
                    kelp: 2,
                },
            },
        },
        rayBiology: {
            name: "Ray Biology",
            desc: "Though kindred to the sharks, we know so little about the rays. If only we could fix this. We need to bait a sand trap.",
            researchedMessage:
                "Apparently we could have just asked. We learned how rays make more rays. It's kinda similar to sharks, really, but rays.",
            effectDesc:
                "Rays are twice as effective, and ray makers are available. We may never repair the shark-ray relations to their former state after how awkward this whole affair was.",
            cost: {
                science: 12500,
                sand: 7500,
            },
            required: {
                upgrades: ["biology"],
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                },
            },
        },
        crabBiology: {
            name: "Crab Biology",
            desc: "Crabs are a mystery. They keep to themselves and dig up crystals or put down plants. What is even up with that? What ARE crabs??",
            researchedMessage:
                "It turns out crabs are friendly crustaceans that have revealed to the sharks the secrets of crab generation. It involves eggs, or something. Squirmy eggs.",
            effectDesc:
                "Crabs and planter crabs are four and two times as effective, respectively, and crab brood are available. Crabs are alright but they are also sort of terrifying and weird. Good thing they're on our side!",
            cost: {
                science: 12500,
                kelp: 500,
            },
            required: {
                upgrades: ["biology", "sunObservation"],
                seen: ["seaApple"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 4,
                    planter: 2,
                },
            },
        },
        exploration: {
            name: "Exploration",
            desc: "Swim beyond the home seas to see what can be found!",
            researchedMessage: "Found lots of schools of fish! So many different schools! And such untapped sand reserves!",
            effectDesc: "Sharks and rays are twice as effective. Did you know oceans are big? Fascinating!",
            cost: {
                science: 25000,
                fish: 100000,
            },
            required: {
                upgrades: ["sunObservation"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                    ray: 2,
                },
            },
        },
        transmutation: {
            name: "Transmutation",
            desc: "By heating things up and doing science things to them, maybe new things can be made!",
            researchedMessage: "A new form of material has been discovered! It has been named after its discoverer, Dr. Sharkonium.",
            effectDesc: "Enables transmutation of some random junk we have lying around into sharkonium, material of the future.",
            cost: {
                science: 125000,
                crystal: 40000,
                sand: 250000,
            },
            required: {
                upgrades: ["thermalVents", "underwaterChemistry"],
            },
        },
        automation: {
            name: "Automation",
            desc: "Using sharkonium, we can make things to do things so we don't have to do the things!",
            researchedMessage: "Now we don't have to do all the work, machines can do it for us! Future!!",
            effectDesc: "Machines can be built to supplement population duties. This is efficient.",
            cost: {
                sharkonium: 25000,
            },
            required: {
                upgrades: ["transmutation"],
            },
        },
        engineering: {
            name: "Engineering",
            desc: "The machines sort of suck. Let's make them better by learning how!",
            researchedMessage: "The machines are twice as good now! We've figured out new designs in the process, too!",
            effectDesc: "Machines are twice as effective. Auto-transmuters are now possible to create.",
            cost: {
                sharkonium: 100000,
            },
            required: {
                upgrades: ["automation"],
                seen: ["fishMachine", "crystalMiner", "sandDigger"],
            },
            effect: {
                incomeMultiplier: {
                    crystalMiner: 8,
                    fishMachine: 2,
                    sandDigger: 4,
                },
            },
        },
        calciniumStudies: {
            name: "Calcinium Studies",
            desc: "The lobsters have seen our transmutation process, and they say that it reminds of something?",
            researchedMessage: "And there we have it. Calcinium, I guess! Surprisingly strong.",
            effectDesc:
                "Learned how to manufacture calcinium. I wonder what it's for? The lobsters are currently consolidating their information on it.",
            cost: {
                science: 450000,
                clam: 1000000,
                crystal: 5000000,
            },
            required: {
                upgrades: ["transmutation"],
                seen: ["sharkonium"],
            },
        },
        calciniumRobotics: {
            name: "Calcinium Robotics",
            desc: "So the lobsters remembered what calcinium is for.",
            researchedMessage: "With enough effort, we've managed to fashion calcinium tools for the frenzy.",
            effectDesc:
                "Rays and planter crabs can be trained as clam scavengers and seabed strippers. These tools are designed to work without input from their users. Freaky.",
            cost: {
                calcinium: 125000,
            },
            required: {
                upgrades: ["automation", "calciniumStudies"],
                seen: ["calcinium"],
            },
        },
        calciniumCybernetics: {
            name: "Calcinium Cybernetics",
            desc: "Robot tools are great and all, but they're pretty dumb on their own. We could do better if we learned to control them.",
            researchedMessage:
                "A bundle of crumpled blueprints and a few morally dubious experiments later, brains can now interface with calcinium machines. Future!",
            effectDesc:
                "Clam scavengers are twice as effective and seabed strippers are four times as effective. Also, we can make calcinium converters??",
            cost: {
                science: 1250000,
                calcinium: 500000,
            },
            required: {
                upgrades: ["calciniumRobotics"],
            },
            effect: {
                incomeMultiplier: {
                    clamScavenger: 2,
                    seabedStripper: 4,
                },
            },
        },
        farExploration: {
            name: "Far Exploration",
            desc: "Explore the vast reaches beyond the home ocean.",
            researchedMessage: "Crystal-rich deposits were found, as well as strange, deep chasms.",
            effectDesc:
                "Crabs are eight times as effective, and crystal miners are twice as effective. Did you know oceans are actually even bigger than big? Remarkable!",
            cost: {
                science: 5000000,
                clam: 7500000,
            },
            required: {
                upgrades: ["exploration"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 8,
                    crystalMiner: 2,
                },
            },
        },
        recyclerDiscovery: {
            name: "Recycler",
            desc: "Devise a system of pulverising unwanted resources into a component paste, and reusing them as something else.",
            researchedMessage:
                "Well this thing is frankly terrifying. I wouldn't swim anywhere near the input holes if I were you. Maybe it'll help though!",
            effectDesc: "Allows recycling of materials by virtue of a horrifying mechanical maw that consumes all that ventures near it. Future?",
            cost: {
                science: 7500000,
                sharkonium: 1000000,
            },
            required: {
                upgrades: ["engineering"],
            },
        },
        iterativeDesign: {
            name: "Iterative Design",
            desc: "The machines are useful, but they could be better. Let's build new ones, from scratch!",
            researchedMessage: "As it turns out, science is about learning from mistakes, or so the scientists say. About their own mistakes.",
            effectDesc:
                "Scientists are 16 times as effective, crystal miners and sand diggers 8 times, fish machines 4 times, and auto transmuters 4 times faster. Finally, some REAL engineering!",
            cost: {
                science: 40000000,
                sharkonium: 5000000,
            },
            required: {
                upgrades: ["engineering"],
            },
            effect: {
                incomeMultiplier: {
                    crystalMiner: 8,
                    fishMachine: 4,
                    sandDigger: 8,
                    autoTransmuter: 4,
                    scientist: 16,
                },
            },
        },
        superprocessing: {
            name: "Superprocessing",
            desc: "The recycler wasn't really meant for millions of fish at once. Seeing as that transaction is fairly common, we should probably do something about it.",
            researchedMessage: "Eureka! If we make the big things bigger, and the grinders grindier, we can process way more material at once!",
            effectDesc:
                "The recycler's efficiency only starts dropping at 10 million material inserted at once, instead of 100 thousand. The base efficiency is now 100%.",
            cost: {
                science: 100000000,
                sharkonium: 1e7,
                junk: 1e7,
            },
            required: {
                upgrades: ["iterativeDesign", "recyclerDiscovery"],
            },
        },
        bioengineering: {
            name: "Bioengineering",
            desc: "The lobsters propose a more thorough distribution of cybernetics.",
            researchedMessage: "We planted chips in everyone we could find. Efficiency has increased enormously!",
            effectDesc: "128x efficiency to sharks and planters, 64x to scientists, crabs, and lobsters, 32x to rays. It's about time!",
            cost: {
                science: 250000000,
                calcinium: 7500000,
            },
            required: {
                upgrades: ["calciniumCybernetics", "iterativeDesign"],
                seen: ["clamScavenger", "seabedStripper"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 128,
                    ray: 32,
                    crab: 32,
                    lobster: 64,
                    scientist: 64,
                    planter: 128,
                },
            },
        },
        highEnergyFusion: {
            name: "High-Energy Fusion",
            desc: "The lobsters are excited to show us something, but they need a lot of help first.",
            researchedMessage: "The process is so bright, it could melt out our eyes - but it's so much better than the old fusion.",
            effectDesc: "Improved clam-crystal fusion ratio from 5-1 to 1-5. Recycler reshmycler, we have FUSION!!",
            cost: {
                science: 1e9,
            },
            required: {
                upgrades: ["iterativeDesign", "pearlConversion"],
            },
            customEffect(background) {
                return `${sharktext.getResourceName("clam", false, 2, background)} to ${sharktext.getResourceName(
                    "crystal",
                    false,
                    2,
                    background,
                )} conversion effectiveness ×25`;
            },
        },
        gateDiscovery: {
            name: "Chasm Exploration",
            desc: "A campaign of risky, foolhardy expeditions to the deeps, to find whatever can be found.",
            researchedMessage: "A strange structure was found from clues within the chasms. The cost was great, but the discovery is greater!",
            effectDesc: "Something ancient lurked in the depths.",
            cost: {
                science: 1e10,
                shark: 100000,
                fish: 50000000,
            },
            required: {
                upgrades: ["farExploration"],
            },
        },
        sentientCircuitBoards: {
            name: "Sentient Circuit Boards",
            desc: "The lobsters propose a final step.",
            researchedMessage: "Despite objections, the plan went ahead. Birthgivers now transfer their cybernetics to every single child they bear.",
            effectDesc:
                "Efficiency of nurses, ray makers, and crab broods up 64 times. Berriers are up 128 times. It's all for the sake of the frenzy. It's better this way.",
            cost: {
                calcinium: 1e8,
                science: 2e10,
            },
            required: {
                upgrades: ["bioengineering"],
            },
            effect: {
                incomeMultiplier: {
                    nurse: 64,
                    maker: 64,
                    brood: 64,
                    berrier: 128,
                },
            },
        },
        mobiusShells: {
            name: "Mobius Shells",
            desc: "We don't know how to describe what the lobsters are suggesting.",
            researchedMessage:
                "They went through with it. We didn't get the chance to tell otherwise. Now when we see them, we're not even sure what we're looking at. In fact, we'd like to stop looking now.",
            effectDesc: "We tried to ask them what happened. They won't talk to us anymore.",
            cost: {
                calcinium: 5e10,
                lobster: 1e8,
            },
            required: {
                upgrades: ["sentientCircuitBoards", "gateDiscovery", "highEnergyFusion"],
                seen: ["seaApple"],
            },
            effect: {
                incomeMultiplier: {
                    lobster: 4096,
                    berrier: 4096,
                    calciniumConverter: 4096,
                },
            },
        },
    },
    volcanic: {
        packHunting: {
            name: "Pack Hunting",
            desc: "Convince rays to hunt in packs for higher catch efficiency.",
            researchedMessage: "By hunting in groups, rays can now effectively target large schools of fish before they dart away.",
            effectDesc: "Hunting in groups makes rays twice as effective. Shark strategy is efficient.",
            cost: {
                science: 25,
                fish: 1000,
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                },
            },
        },
        curiousCollection: {
            name: "Curious Collection",
            desc: "We've been collecting all this 'coral' stuff. What actually IS it?",
            researchedMessage:
                "It's an animal of some kind, since it moves. It clearly eats something, but we have no idea what. It just kinda reaches into the water sometimes. Weird.",
            effectDesc:
                "We now have the most absolutely rudimentary understanding of coral. Crabs and curious crabs work twice as efficiently because of this.",
            cost: {
                science: 125,
                coral: 20,
            },
            effect: {
                incomeMultiplier: {
                    crab: 2,
                    curiousCrab: 2,
                },
            },
        },
        seabedGeology: {
            name: "Seabed Geology",
            desc: "Study the bottom of the ocean to determine the rich, deep, juicy secrets it contains.",
            researchedMessage: "Not only did we find a whole bunch of weird things, the rays found that there was more sand!",
            effectDesc:
                "Rays are twice as effective with their understanding of the seabed and its varieties of sediment, and crabs are twice as effective at finding coral.",
            cost: {
                science: 600,
                sand: 5000,
            },
            required: {},
            effect: {
                incomeMultiplier: {
                    ray: 2,
                    crab: 2,
                },
            },
        },
        thermalVents: {
            name: "Thermal Vents",
            desc: "Investigate the boiling vents that just seem to keep on heating things up.",
            researchedMessage: "As it turns out, they're constantly spewing out resources! So that's where all this sand is coming from...",
            effectDesc: "A power source for future technologies has been discovered, but more importantly, we can begin taking stuff from the vents.",
            cost: {
                science: 1500,
                sand: 5000,
                coral: 100,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
            effect: {
                addAlgaeIncome: {
                    world: 1,
                },
                addSandIncome: {
                    world: 5,
                },
            },
        },
        spongeCollection: {
            name: "Sponge Collection",
            desc: "We can see these things littering the reefs and beds, but we don't know how to collect them without breaking them.",
            researchedMessage:
                "Understanding the fragile nature of sponges and their weird porous texture, we can now collect sponges by snipping or just not biting so hard.",
            effectDesc: "Sponge can be collected in the same way fish can be.",
            cost: {
                science: 2500,
            },
            required: {
                upgrades: ["thermalVents"],
            },
        },
        statsDiscovery: {
            name: "Storage Caverns",
            desc: "It's about time to start moving the stores we have to a better place. We've found one but it needs setting up.",
            researchedMessage:
                "All the goods we've acquired are now being stored and itemised in a mostly flooded cavern system. We're organized! Sort of!",
            effectDesc: "By storing things in a centralised location, we now finally have an idea of what we're doing...sort of.",
            cost: {
                science: 4000,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
        },
        /*         kelpCatching: {
            name: "Kelp Catching",
            desc: `The vents spew out kelp, but we just pick it up when it hits the ground. Maybe it's more efficient (maybe sustainable?????) to grab it while it's still flying around.`,
            researchedMessage: `We have found that crabs are great at catching things. Y'know, since, like, claws and stuff. With proper instruction, we can direct them to increase our kelp yield.`,
            effectDesc: "Through careful observation and training, crabs can be made catchers to increase our kelp output from vents.",
            cost: {
                sand: 30000,
                science: 500,
            },
            required: {
                upgrades: ["sustainableSolutions"],
            },
        },
        coralSymbiosis: {
            name: "Coral Symbiosis",
            desc: `Alright, so according to some very "helpful" comments from the shrimp, we need to live alongside the environment instead of taking advantage of it. Suuuure.`,
            researchedMessage: `Almost all of the coral we find can catch small fish, and through that, we've found a way to live alongside them. By "hiring" them. To get us fish.`,
            effectDesc:
                "We don't just throw coral in a pile anymore; now they're all on payroll, and we take a cut of their fish. I hope you're happy, shrimps.",
            cost: {
                coral: 100,
                science: 1000,
            },
            required: {
                upgrades: ["sustainableSolutions"],
            },
            effect: {
                addFishIncome: {
                    coral: 0.2,
                },
            },
        }, */
        agriculture: {
            name: "Agriculture",
            desc: "Apparently, we're not supposed to be stealing sponge off the seabed. Stealing from who, exactly???",
            researchedMessage:
                "To the shrimps' credit, it's a lot easier to do this when we make more of them ourselves. Clumping them up and letting them grow is an efficient solution.",
            effectDesc: "Sponge farms are now available.",
            cost: {
                sand: 80000,
            },
            required: {
                upgrades: ["spongeCollection"],
                seen: ["sponge"],
            },
        },
        consistentCommunication: {
            name: "Consistent Communication",
            desc: "Okay shrimps, look! We have algae to make food for sponges! We don't need your sponges anymore!",
            researchedMessage: "With ample demonstration of what we've gathered through farming, a few shrimp are convinced of our good intentions.",
            effectDesc: "Can now hire shrimp, though they're kinda mean. How were we supposed to know that sponge needs algae for some reason?",
            cost: {
                sponge: 250,
            },
            required: {
                upgrades: ["spongeCollection"],
                seen: ["sponge"],
            },
        },
        biology: {
            name: "Biology",
            desc: "What are we? What is inside us? Why do we move, when other things do not?",
            researchedMessage: "With a better grasp of our own biology, we can better understand our limitations. Maybe we should keep this up.",
            effectDesc:
                "Rays and crabs are twice as effective at their jobs. Did you know that we have some special thing called fins, and that's why we can swim, but crabs can't??",
            cost: {
                science: 15000,
            },
            required: {
                upgrades: ["consistentCommunication"],
                seen: ["shrimp"],
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                    crab: 2,
                },
            },
        },
        sociology: {
            name: "Sociology",
            desc: "What is a frenzy? Why do we obey our orders? Why do we work together?",
            researchedMessage: "Progress, prosperity, organization, order. We choose to be a part of this society, and that is what creates it.",
            effectDesc: "Shrimp and sponge farms are twice as effective now that we can grasp the idea of a social system being different than ours.",
            cost: {
                science: 15000,
                sponge: 1000,
            },
            required: {
                upgrades: ["consistentCommunication"],
                seen: ["shrimp"],
            },
            effect: {
                incomeMultiplier: {
                    shrimp: 2,
                    spongeFarm: 2,
                },
            },
        },
        rayBiology: {
            name: "Ray Biology",
            desc: "Though kindred to the sharks, we know so little about the rays. If only we could fix this. We need to bait a sand trap.",
            researchedMessage:
                "Apparently we could have just asked. We learned how rays make more rays. It's kinda similar to sharks, really, but rays.",
            effectDesc:
                "Rays are twice as effective, and ray makers are available. We may never repair the shark-ray relations to their former state after how awkward this whole affair was.",
            cost: {
                science: 25000,
                sand: 100000,
            },
            required: {
                upgrades: ["biology"],
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                },
            },
        },
        eusociality: {
            name: "Eusociality",
            desc: "The shrimp are weird. They have some advanced social system beyond our comprehension. What's their deal?",
            researchedMessage: "We have learned far more than we needed to about the duties of egg bearing queens in eusocial colonies.",
            effectDesc: "Shrimp queens are available, sponge farms are twice as fast, and we'll never sleep soundly again.",
            cost: {
                sponge: 7500,
            },
            required: {
                upgrades: ["sociology"],
            },
            effect: {
                incomeMultiplier: {
                    spongeFarm: 2,
                },
            },
        },
        crabBiology: {
            name: "Crab Biology",
            desc: "Crabs are a mystery. They keep to themselves and dig up coral or think about stuff. What is even up with that? What ARE crabs??",
            researchedMessage:
                "It turns out crabs are friendly crustaceans that have revealed to the sharks the secrets of crab generation. It involves eggs, or something. Squirmy eggs.",
            effectDesc:
                "Crabs and curious crabs are twice as effective and crab broods are available. Crabs are alright but they are also sort of terrifying and weird. Good thing they're on our side!",
            cost: {
                science: 35000,
                coral: 750,
            },
            required: {
                upgrades: ["biology"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 2,
                    curiousCrab: 2,
                },
            },
        },
        xenobiology: {
            name: "Xenobiology",
            desc: "Okay...so rays, crabs, shrimp, we all have biology. But what about these faceless things?",
            researchedMessage: "Yes, they are alive! They live, but not like us. They sit still for some reason!",
            effectDesc: "Unlocked the secrets of sponge. Sorta. Sponge farms produce twice as many now.",
            cost: {
                science: 100000,
            },
            required: {
                upgrades: ["eusociality", "biology"],
            },
            effect: {
                incomeMultiplier: {
                    spongeFarm: 2,
                },
            },
        },
        properPractices: {
            name: "Proper Practices",
            desc: "We've just been haphazardly throwing sponges here and there and hoping that they grow. In retrospect, not the greatest idea.",
            researchedMessage: "By arranging sponges in rows, we can give them all the space they need to grow! Eureka!",
            effectDesc: "Spreading out sponges makes them grow four times as fast.",
            cost: {
                science: 200000,
                sponge: 25000,
            },
            required: {
                upgrades: ["xenobiology"],
            },
            effect: {
                incomeMultiplier: {
                    spongeFarm: 4,
                },
            },
        },
        wormWarriors: {
            name: "Worm Warriors",
            desc: "Shrimp sponge hives are under constant threat from outside invaders that aren't us. A collaboration effort might help them out.",
            researchedMessage: "Our efforts have lead to the establishment of a new shrimp caste - the worm warrior.",
            effectDesc: "Shrimp queens are twice as efficient now that they don't need to worry about worms eating them.",
            cost: {
                sponge: 75000,
                shrimp: 5000,
            },
            required: {
                upgrades: ["eusociality"],
            },
            effect: {
                incomeMultiplier: {
                    queen: 2,
                },
            },
        },
        coralCloning: {
            name: "Coral Cloning",
            desc: "This other stuff. Coral. It also has no face. It also doesn't move. Is it alive too?",
            researchedMessage: "Wow! This is alive too! The world is so incredible. Let's farm them.",
            effectDesc: "Unlocked coral farms. I wonder what else is alive! Are the vents alive? What about these rocks?",
            cost: {
                science: 250000,
                coral: 2500,
            },
            required: {
                upgrades: ["xenobiology"],
            },
        },
        sustainableSolutions: {
            name: "Sustainable Solutions",
            desc: "As in, find solutions that the shrimp prefer.",
            researchedMessage:
                "So, as it turns out, the shrimp preference is merely to farm for sponge and coral instead of gathering them. That sounds about right.",
            effectDesc:
                "Sponge farms are thirty-two times as effective, coral farms are twice as effective. We are diverting a lot of attention to the farms now. Maybe too much? Nah.",
            cost: {
                science: 1250000,
                sponge: 500000,
            },
            required: {
                upgrades: ["wormWarriors", "coralCloning"],
            },
            effect: {
                incomeMultiplier: {
                    spongeFarm: 32,
                    coralFarm: 2,
                },
            },
        },
        broodingBiology: {
            name: "Brooding Biology",
            desc: "Crab broods take up...a lot of crabs.",
            researchedMessage: "With enough careful study, we were able to discern that less than 20 crabs are actually needed to make more.",
            effectDesc: "Only 5 crabs are needed per brood. Still gross.",
            cost: {
                science: 2500000,
            },
            required: {
                upgrades: ["sustainableSolutions"],
            },
            customEffect(background) {
                return `${sharktext.getResourceName("brood", false, 2, background)} cost only 5 ${sharktext.getResourceName(
                    "crab",
                    false,
                    2,
                    background,
                )}`;
            },
        },
        feedingTechniques: {
            name: "Feeding Techniques",
            desc: "Alright, so the algae feeds these sponges. How???",
            researchedMessage:
                "The shrimps are baffled by our lack of understanding. They tried explaining it to us, but we don't really get it. Something about 'photosynthesis???'",
            effectDesc:
                "Sponges require a fourth as much algae to live. Shrimp said to move the farms to places where more sun reaches them. What's a sun?",
            cost: {
                science: 3500000,
                sponge: 10000000,
            },
            required: {
                upgrades: ["sustainableSolutions"],
            },
            customEffect(background) {
                return `${sharktext.getResourceName("sponge", false, 2, background)} requires 4× less ${sharktext.getResourceName(
                    "algae",
                    false,
                    2,
                    background,
                )}`;
            },
        },
        secretSmelting: {
            name: "Secret Smelting",
            desc: "The shrimps in our frenzy have a secret recipe...",
            researchedMessage:
                "It's called porite, and it's made with sand and sponges. Unfortunately, it's a lot of sand. Fortunately, this is the ocean.",
            effectDesc: "Learned the secret of porite from the shrimp. Glass has never been so useful, probably.",
            cost: {
                sponge: 40000000,
                sand: 8000000,
            },
            required: {
                upgrades: ["sustainableSolutions"],
            },
        },
        antipestPatrols: {
            name: "Antipest Patrols",
            desc: "Woah, hey, this farm's coral is gone! And look - oh, for goodness' sake...it's more worms.",
            researchedMessage: "Banished the worms. For good. Get out of here!",
            effectDesc:
                "Coral farms are four times as productive without worms secretly eating everything. The worm warrior shrimp made sure of that.",
            cost: {
                science: 4500000,
            },
            required: {
                upgrades: ["sustainableSolutions"],
            },
            effect: {
                incomeMultiplier: {
                    coralFarm: 4,
                },
            },
        },
        secretSmithing: {
            name: "Secret Smithing",
            desc: "With the power of porite, we can finally...uh...wait, what CAN we do with it?",
            researchedMessage: "After consulting our shrimp informants about it, they have suggested that we use the glass to forge tools.",
            effectDesc: "Farmer shrimp, researcher crabs, and shoveler rays are now available. ",
            cost: {
                science: 6500000,
                porite: 1500000,
            },
            required: {
                upgrades: ["secretSmelting"],
                seen: ["porite"],
            },
        },
        medicallyAssistedReproduction: {
            name: "Medically Assisted Reproduction",
            desc: "For all the rays and crabs and shrimp that we DO make, there's a lot that don't make it to adulthood in these boiling waters.",
            researchedMessage:
                "We have given breeders the necessary medical knowledge to address common problems at birth, greatly increasing survival rates.",
            effectDesc: "All breeders are 4 times more effective because a lot more children are making it through to adulthood.",
            cost: {
                science: 1.75e8,
            },
            required: {
                upgrades: ["secretSmithing"],
            },
            effect: {
                incomeMultiplier: {
                    maker: 4,
                    brood: 4,
                    queen: 4,
                },
            },
        },
        glassTempering: {
            name: "Glass Tempering",
            desc: "Glass hardening techniques can improve the usefulness of our tools.",
            researchedMessage:
                "The shrimp have taught us all they know about the properties of glass, and by rapidly heating and cooling it, we can make it stronger!",
            effectDesc:
                "Hardened tools make farmers, shovelers, and researchers twice as impactful. No more comedically timed shattering of vials during important experiments!",
            cost: {
                science: 1e9,
                porite: 2.5e7,
            },
            required: {
                upgrades: ["secretSmithing"],
                seen: ["shoveler", "farmer", "researcher"],
            },
            events: ["volcanicGlassTempering"],
            customEffect(background) {
                return `${sharktext.getResourceName("farmer", false, 2, background)} impact ×2, ${sharktext.getResourceName(
                    "shoveler",
                    false,
                    2,
                    background,
                )} impact ×2, ${sharktext.getResourceName("researcher", false, 2, background)} impact ×2`;
            },
        },
        superSmelting: {
            name: "Super Smelting",
            desc: "Vents make heat. Glass needs heat. ...this gives me an idea!",
            researchedMessage: "Using the giant geothermal vents as supersized forges, we can mass-produce porite!",
            effectDesc:
                "Gained the ability to skim sand and sponge production to auto-smelt porite! See, I told you those vents would be a source for future technology!",
            cost: {
                science: 2e9,
                porite: 1e8,
            },
            required: {
                upgrades: ["secretSmithing"],
                seen: ["shoveler", "farmer", "researcher"],
            },
        },
        firstDraft: {
            name: "First Draft",
            desc: "We need to convince the king not to kill us. Diplomacy seems like the only good option.",
            researchedMessage: "We sent a letter with a ray. The ray came back in a panic, holding another note. The king is not impressed by our \"vapid flattery.\"",
            effectDesc:
                "Tried and failed to resolve this issue via diplomacy. Our messenger has been inconsolable. They won't tell us what happened. This has stressed out the rays and shovelers, who are both working twice as hard.",
            cost: {
                science: 7.5e9,
            },
            required: {
                upgrades: ["glassTempering"],
            },
            events: ["volcanicFirstDraft"],
            effect: {
                incomeMultiplier: {
                    ray: 2,
                },
            },
            customEffect(background) {
                return `${sharktext.getResourceName("shoveler", false, 2, background)} impact ×2`;
            },
        },
        superShovels: {
            name: "Super Shovels",
            desc: "We're running out of sand. We need more sand. Time to get more sand.",
            researchedMessage: "With enough thinking, we agreed on an amazing solution: we simply make the shovels bigger.",
            effectDesc: "Rays and their professions are four times as effective and impactful thanks to huge tools. These things are big, so it's good that the sea has basically infinite sand.",
            cost: {
                science: 1.75e10,
                porite: 2.5e9,
            },
            required: {
                upgrades: ["firstDraft"],
            },
            events: ["volcanicSuperShovels"],
            effect: {
                incomeMultiplier: {
                    ray: 4,
                    maker: 4,
                },
            },
            customEffect(background) {
                return `${sharktext.getResourceName("shoveler", false, 2, background)} impact ×4`;
            },
        },
        massProduction: {
            name: "Mass Production",
            desc: "Bigger. Better. More. We can't defend ourselves without more of everything. We need to ramp up production, NOW!",
            researchedMessage: "Production increased. Factories constructed.",
            effectDesc: "Our ability to mass-produce tools makes farmers, shovelers, and researchers cost a fifth as much porite.",
            cost: {
                porite: 2e11,
            },
            required: {
                upgrades: ["firstDraft"],
            },
            customEffect(background) {
                return `${sharktext.getResourceName("farmer", false, 2, background)} and ${sharktext.getResourceName(
                    "shoveler",
                    false,
                    2,
                    background,
                )} and ${sharktext.getResourceName("researcher", false, 2, background)} cost 80% less ${sharktext.getResourceName(
                    "porite",
                    false,
                    2,
                    background,
                )}`;
            },
        },
        secondDraft: {
            name: "Second Draft",
            desc: "Though we have bolstered our production, we realize that the shrimp still outnumber us. We have to try again.",
            researchedMessage: "We tried again, this time sending a group of shrimp. Only one returned.",
            effectDesc:
                "The shrimp were traitors, so said the king. All but one was locked in the dungeons below his castle. Shrimp and their professions are working twice as hard now. They hope to prove that they are still loyal to him.",
            cost: {
                science: 1e12,
            },
            required: {
                upgrades: ["firstDraft"],
            },
            effect: {
                incomeMultiplier: {
                    shrimp: 2,
                    queen: 2,
                },
            },
            events: ["volcanicSecondDraft"],
        },
        algaeAcolytes: {
            name: "Algae Acolytes",
            desc: "More algae. Feed the sponges. Feed them.",
            researchedMessage: "We may have accidentally created a bit of a cult.",
            effectDesc: "There is now a cult. Of algae. Algae worship and total dedication. I'm not sure if this is a good thing.",
            cost: {
                algae: 2e9,
                sponge: 5e12,
            },
            required: {
                upgrades: ["secondDraft"],
            },
        },
        centralCollection: {
            name: "Central Collection",
            desc: "By taking out the middleshrimps, we can speed up production of sponge.",
            researchedMessage:
                "The haphazard spread of people bringing in sponge has finally come to an end as the Central Collection Agency (CCA) gets to work.",
            effectDesc: "A more organized system of sponge collection has quadrupled sponge profits.",
            cost: {
                sponge: 5e15,
            },
            required: {
                upgrades: ["secondDraft"],
            },
            effect: {
                incomeMultiplier: {
                    spongeFarm: 4,
                },
            },
        },
        rumoredRecollections: {
            name: "Rumored Recollections",
            desc: "Help the acolytes properly investigate all the rumors about the king so that we stand the best chance of averting this war.",
            researchedMessage: "Rumors say the king has a secret, otherworldly portal in his castle. They also say he thinks you aim to replace him.",
            effectDesc:
                "Researchers are four times as impactful. Also, rumors say the king knows you personally. What??? That's clearly not true! Then again, not every rumor is a winner.",
            cost: {
                science: 1e13,
                sponge: 2e16,
            },
            required: {
                upgrades: ["algaeAcolytes"],
            },
            events: ["volcanicCrabReform"],
            customEffect(background) {
                return `${sharktext.getResourceName("researcher", false, 2, background)} impact ×4`;
            },
        },
        sandReform: {
            name: "Sand Reform",
            desc: "We have too many rays collecting sand willy-nilly when we could get more sand if only we were more organized.",
            researchedMessage:
                "Delegated the task of chopping up sand duties to a central agency. Rays have been grouped up and things are back on track.",
            effectDesc:
                "Rays and their professions are four times as effective and impactful. We really have a bad habit of being disorganized, don't we?",
            cost: {
                science: 3e13,
                sand: 1e16,
                sponge: 4e16,
            },
            required: {
                upgrades: ["rumoredRecollections"],
            },
            events: ["volcanicSuperShovels"], // reusing old event that does what we want to do here
            effect: {
                incomeMultiplier: {
                    ray: 4,
                    maker: 4,
                },
            },
            customEffect(background) {
                return `${sharktext.getResourceName("shoveler", false, 2, background)} impact ×4`;
            },
        },
        crabReform: {
            name: "Crab Reform",
            desc: "Okay, these reforms are getting a little ridiculous.",
            researchedMessage:
                "Honestly I'm not sure what the crabs did here, we just let them do their thing. They'll figure it out, they're smart.",
            effectDesc:
                "Crabs and their professions are four times as effective and impactful. Reason is unknown because we don't feel like asking the researchers. If it works, it works.",
            cost: {
                science: 4e13,
                coral: 1e16,
                sponge: 2e17,
            },
            required: {
                upgrades: ["sandReform"],
            },
            events: ["volcanicCrabReform"],
            effect: {
                incomeMultiplier: {
                    crab: 4,
                    brood: 4,
                    curiousCrab: 4,
                },
            },
            customEffect(background) {
                return `${sharktext.getResourceName("researcher", false, 2, background)} impact ×4`;
            },
        },
        landReform: {
            name: "Land Reform",
            desc: "We have too many farms placed willy-nilly when we could use less space if only we were more organized.",
            researchedMessage: "Delegated the task of chopping up land to a central agency. Farms have been moved and things are back on track.",
            effectDesc: "Farms cost a fifth of the sand. We really have a bad habit of being disorganized, don't we?",
            cost: {
                science: 5e15,
                sponge: 5e18,
            },
            required: {
                upgrades: ["secondDraft"],
            },
            customEffect(background) {
                return `${sharktext.getResourceName("spongeFarm", false, 2, background)} and ${sharktext.getResourceName(
                    "coralFarm",
                    false,
                    2,
                    background,
                )} cost 80% less ${sharktext.getResourceName("sand", false, 2, background)}`;
            },
        },
        finalDraft: {
            name: "Final Draft",
            desc: "Third time's the charm. We're out of options here.",
            researchedMessage:
                "You went personally. The king's guard captured you and brought you to him, but as he started to speak, he stopped suddenly. Confusion replaced the hostility in his voice as he examined you from afar, and he asked you to speak instead.",
            effectDesc: "You expressed that you didn't mean to replace him. He agreed to follow you to the city to see that for himself.",
            cost: {
                science: 2e16,
            },
            required: {
                upgrades: ["landReform"],
            },
        },
        apologeticAmnesty: {
            name: "Apologetic Amnesty",
            desc: "The king is willing to show some mercy. Give him what he wants - repayment for what we stole, apparently.",
            researchedMessage: "The king has decided to open the gate for us, on the condition that he takes control of the frenzy. A deal's a deal.",
            effectDesc:
                "The king took us into an old, secret room behind the throne. His assistants flipped the right levers and switches, and the gate opened.",
            cost: {
                sponge: 1e21,
            },
            required: {
                upgrades: ["finalDraft"],
            },
        },
        /* passivePores: {
            name: "Passive Pores",
            desc: "You mean to tell me that sponge has been coming out of the vents this whole time, and we just didn't notice?",
            researchedMessage:
                "We've equipped our catchers to help them carefully retreieve sponge that flies out of the vents every once in a while.",
            effectDesc: `Vents now provide a passive sponge income.`,
            cost: {
                porite: 25000,
            },
            required: {
                upgrades: ["secretSmithing"],
            },
            effect: {
                addSpongeIncome: {
                    world: 0.5,
                },
            },
        },
        agricaching: {
            name: "Agricaching",
            desc: "No, not agri<i>catching</i>, we already did that. It's agri<i>caching</i>; we're caching this time.",
            researchedMessage:
                "Decided to split up kelp and sponge into many groups, hopefully attracting more sea apples and evenly consuming algae that way.",
            effectDesc:
                "We're twice as effective at finding sea apples on kelp, and sponges grow and consume twice as fast. Organization is the future.",
            cost: {
                sand: 2500000,
                porite: 50000,
            },
            required: {
                upgrades: ["secretSmithing"],
            },
            effect: {
                incomeMultiplier: {
                    kelp: 2,
                    sponge: 2,
                },
            },
        },
        ventFunneling: {
            name: "Vent Funneling",
            desc: "The vents spew stuff all over the place, making it hard to collect things from them. Maybe we could construct a way to condense, or at least aim, the stuff coming out?",
            researchedMessage: "Porite can resist the heat of the smaller vents, so we've built tubes to make their output less all-over-the-place.",
            effectDesc: `We are 3 times more effective at collecting resources from the vents, but also, we're 500 times better at collecting sand from them. It all collects into a neat little pile.`,
            cost: {
                porite: 50000,
            },
            required: {
                upgrades: ["passivePores"],
            },
            effect: {
                sandMultiplier: {
                    world: 500,
                },
                kelpMultiplier: {
                    world: 3,
                },
            },
        }, */

        /* culturalCoalescence: {
            name: "Cultural Coalescence",
            desc: "Despite our rich working relationship, we have a poor understanding of shrimp society.",
            researchedMessage: "The shrimp gave us all lessons in how their society functions, held thrice weekly.",
            effectDesc:
                "Shrimp and shrimp queens are twice as effective. Fun fact: the king has lived for a very, very long time. Nobody quite knows how.",
            cost: {
                science: 2000000,
                porite: 5000000,
            },
            required: {
                upgrades: ["superShovels"],
            },
            effect: {
                incomeMultiplier: {
                    shrimp: 2,
                    queen: 2,
                },
            },
        },
        centralizedVentSystem: {
            name: "Centralized Venting System",
            desc: "It's about time we finished organizing this loosely-tied-together vent operation.",
            researchedMessage:
                "By building even more tubes, we have centralized our vents' output to a single area, greatly improving efficiency of extraction and sorting!",
            effectDesc:
                "Now that all the resources end up in one convenient location, we take advantage our vents' production 3 times more efficiently.",
            cost: {
                science: 2000000,
                porite: 5000000,
            },
            required: {
                upgrades: ["ventFunneling", "superShovels"],
            },
            effect: {
                incomeMultiplier: {
                    world: 3,
                },
            },
        }, */

        /*         speedySponges: {
            name: "Speedy Sponges",
            desc: "The algae acolytes have an idea.",
            researchedMessage: "We have no idea what they did, but it worked.",
            effectDesc: "Sponges reproduce 4 times faster. The acolytes won't tell us how they did it. They keep secrets from us now.",
            cost: {
                science: 15000000,
                porite: 100000000,
            },
            required: {
                upgrades: ["algaeAcolytes"],
            },
            effect: {
                incomeMultiplier: {
                    sponge: 4,
                },
            },
        },
        superiorSmelting: {
            name: "Superior Smelting",
            desc: "We think we have a way to improve the process of creating porite.",
            researchedMessage:
                "By preparing and exercising more control over the smelting process, we have lowered the sand requirement significantly.",
            effectDesc:
                "Porite needs 10 times less sand to be made. I knew our process before was bad, but I didn't think it had THAT MUCH room for improvement...",
            cost: {
                science: 15000000,
                porite: 100000000,
            },
            required: {
                upgrades: ["algaeAcolytes"],
            },
        },
        inventiveIndustry: {
            name: "Inventive Industry",
            desc: "Shrimp industry is booming! Others, not so much.",
            researchedMessage: "Division of resources is necessary for a stable economy. ",
            effectDesc:
                "Crabs, rays, ray makers, crab broods, times 8. Putting resources toward our non-shrimp members has paved the way for universal prosperity.",
            cost: {
                science: 100000000,
                porite: 500000000,
            },
            required: {
                upgrades: ["speedySponges"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 8,
                    ray: 8,
                    maker: 8,
                    brood: 8,
                },
            },
        },
        treatiesOfSustainability: {
            name: "Treaties Of Sustainability",
            desc: "To convince the king of our honesty, we will need to do a lot of thinking.",
            researchedMessage: "The king is wary of our progress. He questions if our use of the vents is healthy for other sea life.",
            effectDesc:
                "We need to suck up to the king if we want the gate activated, so that's what we'll deign to do. In the meantime, times 8 to crabs, rays, ray makers, and broods.",
            cost: {
                science: 1e11,
            },
            required: {
                upgrades: ["consistentCommunication"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 8,
                    ray: 8,
                    maker: 8,
                    brood: 8,
                },
            },
        }, */
    },
    tempestuous: {
        statsDiscovery: {
            name: "A Cave",
            desc: "You spot a cave.",
            researchedMessage: "Finally, some rest.",
            effectDesc:
                "Found a place to stay that's not being assaulted by horrible wind. The frenzy can make short trips outside without much risk.",
            cost: {
                fish: 500,
            },
            required: {},
            events: ["tempestuousFindCave"],
        },
        crystalBite: {
            name: "Crystal Bite-Gear",
            desc: "Bite the crystals we have into something to help biting!",
            researchedMessage: "Weird teeth-wear has been developed, and sharks can now catch fish better as a result.",
            effectDesc: "Sharks are twice as effective with their new biting gear. Turns out they work better outside the mouth!",
            cost: {
                science: 50,
                fish: 10,
                crystal: 5,
            },
            required: {
                seen: ["science"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                },
            },
        },
        cavernousContact: {
            name: "Cavernous Contact",
            desc: "The scientists have reported noises from the dark backside of the cave.",
            researchedMessage: "Found weird long-nose fish. Long, pointy noses... It was an awkward first encounter.",
            effectDesc: "Billfish can be recruited to brave the storm for more fish.",
            cost: {
                science: 50,
                fish: 250,
            },
            required: {
                upgrades: ["crystalBite"],
            },
        },
        crystalSpade: {
            name: "Crystal Spades",
            desc: "Fashion strange harness-tools for the rays.",
            researchedMessage: "The rays can now bother the sand more effectively, and dig up more sand now!",
            effectDesc: "Rays are twice as effective with their specially adapted digging tools.",
            cost: {
                science: 50,
                sand: 500,
                crystal: 5,
            },
            required: {
                seen: ["science"],
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                },
            },
        },
        crystalContainer: {
            name: "Crystal Containers",
            desc: "Make weird bottle things from the crystals we have. Maybe useful??",
            researchedMessage: "Well, things can go into these containers that aren't water. This makes science easier!",
            effectDesc: "Scientists are twice as effective at making with the science.",
            cost: {
                science: 100,
                crystal: 50,
            },
            required: {
                seen: ["science"],
            },
            effect: {
                incomeMultiplier: {
                    scientist: 2,
                },
            },
        },
        crystalSpear: {
            name: "Crystal Spear",
            desc: "Our spear-wielding friends could use an upgrade.",
            researchedMessage: "We've designed various pointy implements for billfish to use. A sharper slash is a better slash.",
            effectDesc: "Billfish catch fish two and a half times faster thanks to a diversified toolset.",
            cost: {
                science: 125,
                fish: 1000,
                crystal: 25,
            },
            required: {
                upgrades: ["cavernousContact"],
                seen: ["billfish"],
            },
            effect: {
                incomeMultiplier: {
                    billfish: 2.5,
                },
            },
        },
        seabedGeology: {
            name: "Seabed Geology",
            desc: "The billfish have volunteered to survey the seafloor for us. It's a risky mission, but it's a necessary one.",
            researchedMessage:
                "They came back with a bunch of weird stuff, but were particularly happy about 'seagrass'. They say it will come in handy.",
            effectDesc: "Rays are twice as effective with their understanding of the seabed and its varieties of sediment. Also got seagrass. Yay?",
            cost: {
                science: 250,
                sand: 750,
            },
            required: {
                upgrades: ["cavernousContact", "crystalContainer"],
                seen: ["billfish"],
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                },
            },
            events: ["tempestuousGiveSeagrass"],
        },
        underwaterChemistry: {
            name: "Underwater Chemistry",
            desc: "With the weird bottles, we can now put things and other things into them and see what happens.",
            researchedMessage: "Well, nothing useful was determined, but if we keep on doing it we make tremendous leaps for science!",
            effectDesc: "Scientists are twice as effective with their new chemical insights.",
            cost: {
                science: 250,
                crystal: 50,
            },
            required: {
                upgrades: ["crystalContainer"],
            },
            effect: {
                incomeMultiplier: {
                    scientist: 2,
                },
            },
        },
        sandbagging: {
            name: "Sandbagging",
            desc: "If crabs venture out too far, they risk getting lost. The billfish have a suggestion.",
            researchedMessage: "The billfish showed us how to tie seagrass into bundles. By filling them with sand, we can weigh down crabs!",
            effectDesc: "We can equip crabs with sandbags to make them into stormgoers. They can venture much farther from the cave.",
            cost: {
                science: 500,
                sand: 5000,
                seagrass: 10,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
        },
        xenobiology: {
            name: "Xenobiology",
            desc: "This seagrass stuff is mostly just green or whatever, but what are these THINGS growing on it?",
            researchedMessage: "Flowers! What does that even mean!? Further research required. It could be such a benefit for science!",
            effectDesc: "We can now dissect seagrass flowers to further the cause of science.",
            cost: {
                science: 1250,
                seagrass: 500,
            },
            required: {
                upgrades: ["sandbagging"],
                seen: ["stormgoer"],
            },
        },
        biology: {
            name: "Biology",
            desc: "What is a shark? What is inside a shark, except for large amounts of fish?",
            researchedMessage: "With a new understanding of their own biology, sharks can now specialise in the manufacture of new sharks.",
            effectDesc:
                "Sharks are twice as effective, and nurse sharks can be bought. Did you know shark eggs don't actually form just because a shark wills them to exist?",
            cost: {
                science: 3250,
            },
            required: {
                upgrades: ["xenobiology"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                },
            },
        },
        crabBiology: {
            name: "Crab Biology",
            desc: "Crabs are a mystery. They keep to themselves and dig up crystals or tear up grass. What is even up with that? What ARE crabs??",
            researchedMessage:
                "It turns out crabs are friendly crustaceans that have revealed to the sharks the secrets of crab generation. It involves eggs, or something. Squirmy eggs.",
            effectDesc:
                "Crabs and crab stormgoers are four and two times as effective, respectively, and crab broods are available. Crabs are alright but they are also sort of terrifying and weird. Good thing they're on our side!",
            cost: {
                science: 3500,
                seagrass: 1750,
            },
            required: {
                upgrades: ["biology"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 4,
                    stormgoer: 2,
                },
            },
        },
        billfishBiology: {
            name: "Billfish Biology",
            desc: "We still don't know much about our lance-wielding friends. They zip around in the water and slash at stuff, but what are they REALLY?",
            researchedMessage:
                "We refuse to accept the narrative the billfish are pushing on us, but the scientists are adamant. They say they are literally just fish with big noses.",
            effectDesc:
                "Billfish are four times more effective, and billfish pairs are available. I swear, our scientists must be losing it - these things are not fish, surely.", // says the also large fish
            cost: {
                science: 4000,
                fish: 20000,
            },
            required: {
                upgrades: ["biology"],
                seen: ["billfish"],
            },
            effect: {
                incomeMultiplier: {
                    billfish: 4,
                },
            },
        },
        rayBiology: {
            name: "Ray Biology",
            desc: "Though kindred to the sharks, we know so little about the rays. If only we could fix this. We need to bait a sand trap.",
            researchedMessage:
                "Apparently we could have just asked. We learned how rays make more rays. It's kinda similar to sharks, really, but rays.",
            effectDesc:
                "Rays are four times as effective, and ray makers are available. We may never repair the shark-ray relations to their former state after how awkward this whole affair was.",
            cost: {
                science: 8000,
                sand: 25000,
            },
            required: {
                upgrades: ["biology"],
            },
            effect: {
                incomeMultiplier: {
                    ray: 4,
                },
            },
        },
        thermalVents: {
            name: "Thermal Vents",
            desc: "Investigate the boiling vents that just seem to keep on heating things up.",
            researchedMessage: "This is a wondrous, unending source of heat! Something good must come from this.",
            effectDesc: "A power source for future technologies has been discovered.",
            cost: {
                science: 10000,
                sand: 40000,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
        },
        laserRays: {
            name: "Laser Rays",
            desc: "Using arcane shark mystery science, capture the heat of the vents for use by rays.",
            researchedMessage: "The rays can now be granted gear that will let them fuse sand into crystal! Future!",
            effectDesc: "Laser rays can now be geared up to burn the very sand to glassy crystal.",
            cost: {
                science: 1000,
                sand: 20000,
                crystal: 100,
            },
            required: {
                upgrades: ["thermalVents"],
            },
        },
        heavySifting: {
            name: "Heavy Sifting",
            desc: "The billfish have pointed out that our method of sandbagging could still use a little work.",
            researchedMessage:
                "The billfish showed us their seagrass sifters, and we helped them build more. Now we filter the heaviest sand for sandbagging, and leave the rest for smelting!",
            effectDesc:
                "Stormgoers cost 75% less sand, rays are 4 times as effective at picking up sand, and laser rays are 8 times better at fusing it. We have so, so much to learn about sand...",
            cost: {
                science: 35000,
                seagrass: 15000,
            },
            required: {
                upgrades: ["crabBiology", "laserRays"],
            },
            effect: {
                sandMultiplier: {
                    ray: 4,
                },
                incomeBoost: {
                    laser: 8,
                },
            },
            customEffect(background) {
                return `${sharktext.getResourceName("stormgoer", false, 2, background)} cost 75% less ${sharktext.getResourceName(
                    "sand",
                    false,
                    2,
                    background,
                )}`;
            },
        },
        sunObservation: {
            name: "Sun Observation",
            desc: "We must determine what is with the weird glare on the surface of the water.",
            researchedMessage:
                "Shark science has discovered the sun! It has also discovered that looking directly into the sun hurts. But the plants seem to like it.",
            effectDesc:
                "Stormgoers and scientists are four times as effective. Is a suns worth many fish? We can see a sun, but where is it really? And what is it made of?",
            cost: {
                science: 50000,
            },
            required: {
                upgrades: ["crabBiology"],
            },
            effect: {
                incomeMultiplier: {
                    stormgoer: 4,
                    scientist: 4,
                },
            },
        },
        magicBottles: {
            name: "Magic Bottles",
            desc: "The billfish have found something very, very strange outside: bottles full of wind!",
            researchedMessage: "With enough study, we were finally able to reproduce them. Now the question is, what to do with them?",
            effectDesc: "We can now make magic bottles that spew endless wind. Further study is DEFINITELY required.",
            cost: {
                science: 250000,
                crystal: 20000,
            },
            required: {
                upgrades: ["xenobiology", "crystalSpear"],
            },
        },
        powerfulPropulsion: {
            name: "Powerful Propulsion",
            desc: "We have no idea what's out there. If only we could find a way to fight the storm...",
            researchedMessage:
                "Eureka! Using our newly-made magic bottles, we've devised a mechanism that can turn billfish into high-speed explorers!",
            effectDesc:
                "Bottles and an elaborate system of pulleys to operate them can make billfish into explorers. It's time to go see what's out there.",
            cost: {
                seagrass: 300000,
                crystal: 2500,
            },
            required: {
                upgrades: ["magicBottles"],
            },
        },
        senseOfDirection: {
            name: "Sense of Direction",
            desc: "Just because we can move in the storm does not mean we can get anything done in it.",
            researchedMessage: "Our scientists have devised a method of charting that should help us stay oriented. No more getting lost! Maybe!",
            effectDesc:
                "Explorers are five times as effective and scientists are 32 times as effective - and as a bonus, we can actually read the maps now!",
            cost: {
                science: 500000,
                chart: 80,
            },
            required: {
                seen: ["chart"],
                upgrades: ["sunObservation", "powerfulPropulsion"],
            },
            effect: {
                incomeMultiplier: {
                    billfishExplorer: 5,
                    scientist: 32,
                },
            },
        },
        laserLenses: {
            name: "Laser Lenses",
            desc: "Some ray 'accidentally' shot through a bottle with a laser, and we noticed that the point of impact was distorted... Maybe this is useful.",
            researchedMessage: "It turns out that a more focused beam is also a hotter beam. And hotter probably equals better.",
            effectDesc:
                "Thanks to more focused beams, laser rays need a lot less equipment to start smelting. We shall call this new field of science 'sharkoptics!' Okay, no, we won't.",
            cost: {
                science: 1000000,
                crystal: 25000,
            },
            required: {
                upgrades: ["powerfulPropulsion"],
            },
            customEffect(background) {
                return `${sharktext.getResourceName("laser", false, 2, background)} cost 80% less ${sharktext.getResourceName(
                    "crystal",
                    false,
                    2,
                    background,
                )}`;
            },
        },
        crystalClippers: {
            name: "Crystal Clippers",
            desc: "How did we not think of this sooner?",
            researchedMessage: "Crystal clippers deployed. The stormgoers rejoice.",
            effectDesc: "Stormgoers are three times as effective at picking up seagrass thanks to actual tools.",
            cost: {
                science: 1000000,
                crystal: 50000,
            },
            required: {
                upgrades: ["senseOfDirection"],
            },
            effect: {
                incomeMultiplier: {
                    stormgoer: 3,
                },
            },
        },
        exploration: {
            name: "Exploration",
            desc: "Swim beyond the home seas to see what can be found!",
            researchedMessage: "Found lots of vents, grass, and more empty space! There's really not much out here.",
            effectDesc: "Explorers are four times as effective and scientists are twice as effective. Did you know oceans are big? Fascinating!",
            cost: {
                science: 5000000,
                fish: 2000000,
            },
            required: {
                upgrades: ["senseOfDirection"],
            },
            effect: {
                incomeMultiplier: {
                    billfishExplorer: 4,
                    scientist: 2,
                },
            },
        },
        routing: {
            name: "Routing",
            desc: "We can't see a complete picture yet, be we have just enough that we can see all the best paths to take.",
            researchedMessage:
                "Using the charts we currently have, we've developed a system for moving explorers around with optimal pacing and distribution.",
            effectDesc:
                "Explorers are twice as effective and scientists are four times as effective. So long as everyone follows their instructions. (we can hope)",
            cost: {
                science: 5000000,
                chart: 2500,
            },
            required: {
                upgrades: ["senseOfDirection"],
            },
            effect: {
                incomeMultiplier: {
                    billfishExplorer: 2,
                    scientist: 4,
                },
            },
        },
        heatHarnesses: {
            name: "Heat Harnesses",
            desc: "We've found a lot of vents, but we can't really use them since they're so far away. The billfish point out that crystals retain heat.",
            researchedMessage: "Crystal vests! Remarkable! If we can't go to the heat, we'll just bring the heat to us!",
            effectDesc:
                "Laser rays operate eight times as fast. The heat harnesses will harness heat. Then we will harness heat harness heat to heat things.",
            cost: {
                science: 25000000,
                crystal: 175000,
            },
            required: {
                upgrades: ["laserLenses"],
            },
            effect: {
                incomeMultiplier: {
                    laser: 8,
                },
            },
        },
        superclippers: {
            name: "Superclippers",
            desc: "Bigger.",
            researchedMessage:
                "After a few failed designs (too small), we have landed on a comically sized pair of scissors that will surely increase productivity.",
            effectDesc: "Stormgoers clip eight times as much seagrass. You should have seen the look on their faces.",
            cost: {
                science: 75000000,
                crystal: 1000000,
            },
            required: {
                upgrades: ["crystalClippers"],
            },
            effect: {
                incomeMultiplier: {
                    stormgoer: 8,
                },
            },
        },
        farExploration: {
            name: "Far Exploration",
            desc: "Explore the vast reaches beyond the home ocean.",
            researchedMessage: "Mostly nothing still. But we're not done yet.",
            effectDesc: "Explorers are eight times as effective. Did you know oceans are actually even bigger than big? Remarkable!",
            cost: {
                science: 125000000,
                fish: 2500000,
            },
            required: {
                upgrades: ["exploration"],
            },
            effect: {
                incomeMultiplier: {
                    billfishExplorer: 8,
                },
            },
        },
        universalNavigation: {
            name: "Universal Navigation",
            desc: "With an even bigger view of the world, we need to re-examine our routing techniques.",
            researchedMessage: "This is getting complicated, though we doubt the billfish will struggle with these new instructions.",
            effectDesc: "Explorers are eight times as effective. One way or another, we will uncover the secrets of this world.",
            cost: {
                chart: 50000,
            },
            required: {
                upgrades: ["routing"],
            },
            effect: {
                incomeMultiplier: {
                    billfishExplorer: 8,
                },
            },
        },
        cartographicCompleteness: {
            name: "Cartographic Completeness",
            desc: "Once we've charted enough of the world, we can assemble the pieces into a map.",
            researchedMessage: "We've done it! The grand map is assembled, and...what's that? You found something?",
            effectDesc:
                "All explorers have been dismissed and all charts have been assembled into a single super-map. Nothing else to find, I guess.",
            cost: {
                chart: 1000000,
            },
            required: {
                upgrades: ["powerfulPropulsion"],
                seen: ["chart"],
            },
            customEffect(background) {
                return `1 ${sharktext.getResourceName("map", false, 1, background)}`;
            },
        },
        theExpedition: {
            name: "The Expedition",
            desc: "This is it. That door is the key to everything, I just know it.",
            researchedMessage:
                "We've discovered the giant weather machine making the superstorm. If we want to stop the storm, we'll need to start by understanding this facility.",
            effectDesc:
                "Moved our base of operations to the inside of the weather machine. We'll have to find a way to shut it down from the inside.",
            cost: {
                science: 2e8,
                fish: 5000000,
            },
            required: {
                upgrades: ["cartographicCompleteness"],
            },
        },
        supernaturalSeagrass: {
            name: "Supernatural Seagrass",
            desc: "The stormgoer crabs have adjourned a meeting discussing the new seagrass in this area. They tell us there's something off about it.",
            researchedMessage: "Indeed, something's strange; this seagrass is immune to undersea currents! MUCH more study is required.",
            effectDesc: "Studying seagrass now gives 10 times the science that it used to. MAGIC SUPER SCIENCE, GO!",
            cost: {
                seagrass: 50000000,
            },
            required: {
                upgrades: ["theExpedition"],
            },
            customEffect(background) {
                return `${sharktext.getResourceName("science", false, 1, background)} from ${sharktext.getResourceName(
                    "seagrass",
                    false,
                    1,
                    background,
                )} ×10`;
            },
        },
        secretStudies: {
            name: "Secret Studies",
            desc: "This place is BRIMMING with the weirdest stuff. The scientists seem especially interested in 'documents.' What?",
            researchedMessage:
                "Our scientists, with the help of the billfish, have learned to interpret these strange things. Perhaps we can learn something?",
            effectDesc: "Learned to read these so-called 'documents.' What are the scientists so riled up about? Are they magic or something?",
            cost: {
                science: 3.5e8,
            },
            required: {
                upgrades: ["theExpedition"],
            },
        },
        transmutation: {
            name: "Transmutation",
            desc: "The documents in this place contain the recipe for a strange, new material. If we want to understand the machine, we should probably start here.",
            researchedMessage: "Huzzah! We've replicated this strange material, and named after the first synthesizer, Dr. Sharkonium!",
            effectDesc: "Enables transmutation of some random junk we have lying around into sharkonium, material of the future.",
            cost: {
                science: 4e8,
                crystal: 5000000,
                sand: 10000000,
            },
            required: {
                upgrades: ["secretStudies"],
            },
        },
        automation: {
            name: "Automation",
            desc: "Our documents say we can use sharkonium to do things so we dont have to do the things!",
            researchedMessage:
                "Now we don't have to do all the work - well, mostly. One of these schematics doesn't work because of the winds... Otherwise, FUTURE!!",
            effectDesc: "Machines can be built to supplement population duties. This is efficient.",
            cost: {
                sharkonium: 750000,
            },
            required: {
                upgrades: ["transmutation"],
            },
        },
        sharkoniumReceptors: {
            name: "Sharkonium Receptors",
            desc: "Using our new miracle material, we believe we can enhance the lasers that our rays work with.",
            researchedMessage:
                "Upgraded laser containers can withstand a higher temperature with a more intense beam. Powering up, please stand by...",
            effectDesc: "Laser rays are twice as efficient. It's that whole 'hotter equals better' thing again.",
            cost: {
                science: 7.5e8,
                sharkonium: 1e6,
            },
            required: {
                upgrades: ["transmutation"],
            },
            effect: {
                incomeBoost: {
                    laser: 2,
                },
            },
        },
        engineering: {
            name: "Engineering",
            desc: "The machines suck, but we're not sure how to make them much better.",
            researchedMessage: "After some intense studying, the billfish have volunteered to help us run the machines!",
            effectDesc: "Billfish mechanics can now tinker with machines to keep them running optimally! Auto-transmuters are also possible now.",
            cost: {
                science: 1e9,
                sharkonium: 5e6,
            },
            required: {
                upgrades: ["automation"],
                seen: ["fishMachine", "sandDigger"],
            },
            effect: {},
        },
        heatCoils: {
            name: "Heat Coils",
            desc: "The bowels of the machine contain numerous parts that act like hydrothermal vents.",
            researchedMessage:
                "Specialized coupling instruments have given us a method for extracting heat - and maybe this does something to the weather machine, who knows!",
            effectDesc:
                "Laser rays transmute four times as fast, and let me tell you, having the heat right next to us is sooooooo much better than across the ocean.",
            cost: {
                science: 1.25e9,
                sand: 1.5e8,
            },
            required: {
                upgrades: ["sharkoniumReceptors"],
            },
            effect: {
                incomeMultiplier: {
                    laser: 16,
                },
            },
        },
        internalExploration: {
            name: "Internal Exploration",
            desc: "Our documents tell us an important piece of the puzzle lies deep inside the facility.",
            researchedMessage:
                "The maps led us to a massive generator that's been completely destroyed, and a strange, malfunctioning gate. We don't yet know what this means for us.",
            effectDesc: "Mechanics are five times as effective at tinkering. We now also know that the facility has no power.",
            cost: {
                science: 2e9,
            },
            required: {
                upgrades: ["engineering"],
            },
            events: ["tempestuousInternalExploration"],
            customEffect(background) {
                return `${sharktext.getResourceName("billfishMechanic", false, 1, background)} impact ×5`;
            },
        },
        recyclerDiscovery: {
            name: "Recycler",
            desc: "Devise a system of pulverising unwanted resources into a component paste, and reusing them as something else.",
            researchedMessage:
                "Well this thing is frankly terrifying. I wouldn't swim anywhere near the input holes if I were you. Maybe it'll help though!",
            effectDesc: "Allows recycling of materials by virtue of a horrifying mechanical maw that consumes all that ventures near it. Future?",
            cost: {
                science: 4e9,
                sharkonium: 2.5e7,
            },
            required: {
                upgrades: ["engineering"],
            },
        },
        iterativeDesign: {
            name: "Iterative Design",
            desc: "Our billfish friends are naturals at this. They have organized a committee to suggest an improved set of designs.",
            researchedMessage:
                "Eureka! These new designs are brilliant, I think! I can't understand what's going on anymore! Half of what they said has gone over our heads.",
            effectDesc: "All shark machines run four times as fast, but now laser rays now run 4 times faster too. Yay!",
            cost: {
                science: 8e9,
                sharkonium: 4e8,
            },
            required: {
                upgrades: ["engineering"],
            },
            effect: {
                incomeMultiplier: {
                    fishMachine: 4,
                    sandDigger: 4,
                    autoTransmuter: 4,
                    laser: 4,
                },
            },
        },
        superprocessing: {
            name: "Superprocessing",
            desc: "The recycler wasn't really meant for millions of fish at once. Seeing as that transaction is fairly common, we should probably do something about it.",
            researchedMessage: "Eureka! If we make the big things bigger, and the grinders grindier, we can process way more material at once!",
            effectDesc:
                "The recycler's efficiency only starts dropping at 100 million material inserted at once, instead of 100 thousand. The base efficiency is now 100%.",
            cost: {
                science: 12e9,
                junk: 1e9,
            },
            required: {
                upgrades: ["recyclerDiscovery"],
            },
        },
        schematicSalvaging: {
            name: "Schematic Salvaging",
            desc: "Among the documents we found in the generator room is the disorganized, scattered operator's manual. It's in our best interest to put it back together.",
            researchedMessage:
                "The manual, right here, it says that the machine goes haywire when it runs out of power! So we don't need to shut it down, we need to <i>turn it on!</i>",
            effectDesc:
                "With the power off, everything's caught in a magical feedback loop. We fix this place, we fix the world. Who would build such a dangerous machine?",
            cost: {
                science: 17.5e9,
            },
            required: {
                upgrades: ["internalExploration"],
            },
        },
        supernaturalHarvest: {
            name: "Supernatural Harvest",
            desc: "There's magic inside this grass, surely.",
            researchedMessage: "Indeed, there is! But we have no idea how to use it. So we'll just wrap stuff in it and hope for the best.",
            effectDesc: "New, magic sandbags make stormgoers 99 times better at harvesting stuff. We genuinely have no idea! It just works.",
            cost: {
                seagrass: 4e9,
            },
            required: {
                upgrades: ["supernaturalSeagrass", "internalExploration"],
            },
            effect: {
                incomeMultiplier: {
                    stormgoer: 99,
                },
            },
        },
        cumulusControl: {
            name: "Cumulus Control",
            desc: "Let's put an end to this madness. If we power up the facility, it should finally stop the storm.",
            researchedMessage:
                "As the lights flicker on, an intense feeling of relief washes over you. You can sense it. The storm has stopped...and the gate is open.",
            effectDesc:
                "The billfish are swimming wildly outside. Their frenzied cheering makes anything you try to say inaudible. From one storm, and into the next...",
            cost: {
                science: 4e12,
            },
            required: {
                upgrades: ["schematicSalvaging", "iterativeDesign"],
            },
        },
    },
    chaotic: {
        molluskIdentification: {
            name: "Mollusk Identification",
            desc: "Some of these weird moving rocks are more vocal than others. What's up with that?",
            researchedMessage:
                "Looks like we inadvertently kidnapped a bunch of “snails”. On the bright side, they don't seem too upset about it.",
            effectDesc:
                "We can now recruit snails. They're a little shy, but enjoy clams.",
            cost: {
                clam: 5,
            },
            required: {
                seen: ["clam"],
            },
        },
        snailAcquaintances: {
            name: "Snail Acquaintances",
            desc: "Our first meeting with the snails was a bit awkward… maybe we should try to reconcile?",
            researchedMessage: "We hardly said a word before the snails began relentlessly reassuring us that they were happy and didn't mind what we did. At least it seems to have motivated them.",
            effectDesc: "The snails seem to want to prove themselves to us. They've been working twice as hard.",
            cost: {
                clam: 100,
            },
            required: {
                upgrades: ["molluskIdentification"],
                seen: ["snail"],
            },
            effect: {
                incomeMultiplier: {
                    snail: 2,
                },
            },
        },
        kelpCuriosity: {
            name: "Kelp Curiosity",
            desc: "We've noticed that some snails stare at the green stuff on the floor in fascination. We should support our new friends' interests.",
            researchedMessage:
                "It seemed that the snails were worried that we'd make fun of them for wanting to study the green things. Now that we've shown our support, they're jumping at the opportunity!",
            effectDesc:
                "Snails can now specialise in something they call botany. We don't understand what it is, but are happy to see them happy.",
            cost: {
                clam: 200,
            },
            required: {
                upgrades: ["molluskIdentification"],
                seen: ["snail"],
            },
        },

        statsDiscovery: { required: { upgrades: ["kelpCuriosity"] } },

        notekeeping: {
            name: "Notekeeping",
            desc: "Our snails have a lot of passion, but are often too shy to share their discoveries with one another. Maybe we can find a solution?",
            researchedMessage: "Now our snails don't have to talk to each other to share information! Finally, we can stop re-discovering the same things over and over!",
            effectDesc: "We're now carving clam shells with our discoveries. Our scientific efforts are now more effective!",
            cost: {
                clam: 450,
                science: 50,
            },
            required: {
                upgrades: ["kelpCuriosity"],
            },
            effect: {
                resourceBoost: {
                    science: 2,
                },
            },
        },
        currentContact: {
            name: "Current Contact",
            desc: "Our botanists insist that there are other physical creatures besides us. Apparently they live high above the seabed.",
            researchedMessage: "The creatures were exceptionally friendly. They call themselves turtles. They have shells like the snails, but also have fins. Weird, bumpy fins.",
            effectDesc: "After giving them a hefty amount of kelp as a greeting gift, turtles are now willing to join our frenzy.",
            cost: {
                kelp: 100,
            },
            required: {
                upgrades: ["kelpCuriosity"],
                seen: ["kelp"],
            },
        },
        seabedGeology: {
            name: "Seabed Geology",
            desc: "Some snails stand in awe as the turtles kick up things from the seabed. Maybe we could encourage those snails like we did with the botanists?",
            researchedMessage: "Turns out that some snails are, like, REALLY into rocks. They were even able to find some shiny rocks. Good for them.",
            effectDesc: "Our new understanding of the seabed helps our turtle friends kick up more stuff. Also, some snails have expressed interest in geology.",
            cost: {
                sand: 400,
            },
            required: {
                upgrades: ["currentContact"],
                seen: ["turtle"],
            },
            effect: {
                incomeMultiplier: {
                    turtle: 2,
                },
                addScienceIncome: {
                    snailGeologist: 0.02,
                },
            },
        },
        thermalVents: {
            name: "Thermal Vents",
            desc: "Our geologists are excited about an area where the rocks are hotter. They want supplies to go out and investigate.",
            reserchedMessage: "The snails found an endless well of heat! Also, the turtles told us that \"faded\" creatures tend to congregate towards heat.",
            effectDesc: "Well we can't really do much with it at the moment, but we found a large well of heat. Surely it'll be helpful later.",
            cost: {
                science: 750,
                sand: 1000,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
            effect: {
                incomeMultiplier: {
                    snailGeologist: 2,
                },
            },
        },
        pearlConversion: {
            name: "Pearl Conversion",
            desc: "We sometimes find these shiny things inside of clams. Is there a way to use them?",
            researchedMessage:
                "Well, we can transmute what are called 'pearls' into crystals now, though we also need the rest of the clam, too. (yes, the entire clam)",
            effectDesc:
                "We can turn clams into crystals using the 'pearls' inside them as a focus. Maybe one day we won't need to use the whole clam.",
            cost: {
                science: 1000,
                clam: 500,
                crystal: 100,
            },
            required: {
                upgrades: ["thermalVents"],
            },
        },
        crystalContainer: {
            name: "Crystal Containers",
            desc: "Make weird bottle things from the crystals we have. Maybe useful??",
            researchedMessage: "Well, things can go into these containers that aren't water. This makes science easier!",
            effectDesc: "Scientists are twice as effective at making with the science.",
            cost: {
                science: 350,
                crystal: 100,
            },
            effect: {
                resourceBoost: {
                    science: 2,
                },
            },
            required: {
                seen: ["crystal"],
            },
        },
        underwaterChemistry: {
            name: "Underwater Chemistry",
            desc: "With the weird bottles, we can now put things and other things into them and see what happens.",
            researchedMessage: "Well, nothing useful was determined, but if we keep on doing it we make tremendous leaps for science!",
            effectDesc: "Scientists are twice as effective with their new chemical insights.",
            cost: {
                science: 800,
                crystal: 500,
            },
            required: {
                upgrades: ["crystalContainer"],
            },
            effect: {
                resourceBoost: {
                    science: 2,
                },
            },
        },
        transmutation: {
            name: "Transmutation",
            desc: "By heating things up and doing science things to them, maybe new things can be made!",
            researchedMessage: "A new form of material has been discovered! Our geologists named it sharkonium in honour of those who inspired them.",
            effectDesc: "Enables transmutation of some random junk we have lying around into sharkonium, material of the future.",
            cost: {
                science: 4000,
                crystal: 1500,
                sand: 15000,
            },
            required: {
                upgrades: ["thermalVents", "underwaterChemistry"],
            },
        },
        automation: {
            name: "Automation",
            desc: "Using sharkonium, we can make things to do things so we don't have to do the things!",
            researchedMessage: "Now we don't have to do all the work, machines can do it for us! Future!!",
            effectDesc: "Machines can be built to supplement population duties. This is efficient.",
            cost: {
                science: 3500,
                sharkonium: 250,
            },
            required: {
                upgrades: ["transmutation"],
            },
        },
        agriculture: {
            effect: {
                incomeMultiplier: {
                    snailBotanist: 2,
                },
            },
        },
        sunObservation: {
            name: "Sun Observation",
            desc: "Our turtles periodically disappear near the surface of the water. Why? Is it due to that weird glare?",
            researchedMessage: "Snail science has discovered the sun! Apparently it has nothing to do with the turtle's disappearances, but our botanists are thrilled!",
            effectDesc:
                "Our methods of gaining kelp are twice as effective. What is a sun? We can see a sun, but where is it really? And what is it made of?",
            cost: {
                science: 7500,
            },
            required: {
                upgrades: ["agriculture"],
            },
            effect: {
                resourceBoost: {
                    kelp: 2,
                },
            },
        },
        biology: {
            name: "Biology",
            desc: "What are we? What makes us different from the snails and turtles?",
            researchedMessage: "While the turtles were dismissive of our findings regarding our shark-ness, some snails seem to now be interested in their own biology.",
            effectDesc:
                "Snails can now partake in the science of… snails? We're not entirely sure what the end goal is.",
            cost: {
                science: 1000,
            },
            required: {
                upgrades: ["underwaterChemistry", "agriculture"],
            },
            effect: {
                incomeMultiplier: {
                    snail: 2,
                    turtle: 2,
                },
            },
        },
        snailBiology: {
            name: "Snail Biology",
            desc: "Our snail studying snails want to learn even more about snails. Might as well help them.",
            researchedMessage: "The malacologists eagerly reported their findings regarding the inner working of snails. We didn't understand any of it, but their research seems to be producing more snails.",
            effectDesc: "The science of snails now results in more snails. Hurrah!",
            cost: {
                science: 2500,
                clam: 10000,
            },
            required: {
                upgrades: ["biology"],
                seen: ["snailMalacologist"],
            },
            effect: {
                incomeMultiplier: {
                    snail: 2,
                },
                addSnailIncome: {
                    snailMalacologist: 0.02,
                },
            },
        },
        turtleBiology: {
            name: "Turtle Biology",
            desc: "Where do turtles come from anyways? It seems as if they just spontaneously appear!",
            researchedMessage: "Apparently turtles just abandon their eggs somewhere near the surface of the water! How can they be that carefree about their young?",
            effectDesc: "We can now assign turtles to go rally up any baby turtles that managed to make it into the ocean.",
            cost: {
                science: 5000,
                kelp: 5000,
            },
            required: {
                upgrades: ["biology", "sunObservation"],
            },
            effect: {
                incomeMultiplier: {
                    turtle: 2,
                },
            },
        },
        hyperfixationCommunication: {
            name: "Hyperfixation Communication",
            desc: "The snails and turtles don't know each other too well. We should introduce them.",
            researchedMessage: "The turtles seemed to enjoy the (mostly one-sided) conversations with the snails. They're letting snails ride on their backs now, just to hear more.",
            effectDesc: "Turtles can now specialize in snail transportation. This will significantly speed up the snails.",
            cost: {
                science: 7500,
                crystal: 60000,
            },
            required: {
                upgrades: ["sunObservation"],
            },
        },
        turtleHistory: {
            name: "Turtle History",
            desc: "So... the turtles have really long lives, have they really just been drifting around all this time?",
            researchedMessage: "When the fading began, the turtles did their best to find a solution, but failed. Now they've just accepted things as they are.",
            effectDesc: "Those tales were sad ones... many people who the turtles cared about were lost to the fading.",
            cost: {
                science: 8000,
                kelp: 70000,
            },
            required: {
                upgrades: ["sunObservation"],
            },
        },
        unitedDetermination: {
            name: "United Determination",
            desc: "Learning about the turtle's history seems to have ignited something within the snails.",
            researchedMessage: "The snails believe that even if there's no way to revert what has happened to the faded creatures, they still have to try their best to find a solution. The turtles tell them it's a waste of effort.",
            effectDesc: "Our scientists are determined to save those who have faded, doubling their productivity.",
            cost: {
                science: 10000,
                clam: 800000,
            },
            required: {
                upgrades: ["biology", "turtleHistory"],
            },
            effect: {
                incomeMultiplier: {
                    snailBotanist: 2,
                    snailGeologist: 2,
                    snailMalacologist: 2,
                },
            },
        },
        exploration: {
            name: "Exploration",
            desc: "Carry the snails beyond the home seas to see what can be found!",
            researchedMessage: "We found large schools of creatures who had faded to the currents. The turtles enjoy having extra space to swim in.",
            effectDesc: "With more ocean to drift through, the morale of our turtles has increased!",
            cost: {
                science: 10000,
                kelp: 50000,
            },
            required: {
                upgrades: ["sunObservation"],
            },
            effect: {
                incomeMultiplier: {
                    turtle: 2,
                },
            },
        },
        engineering: {
            effectDesc: "Machines are twice as effective. Auto-transmuters are now possible to create.",
            effect: {
                incomeMultiplier: {
                    crystalMiner: 2,
                    sandDigger: 2,
                },
            },
        },
        chaosTriangulation: {
            name: "Chaos Triangulation",
            desc: "Our top snails claim to have a lead regarding the cause of the fading, they'd like to be taken somewhere.",
            researchedMessage: "The place is littered with the dilapidated remains of machines we've never seen before. Apparently the turtles knew of this place the whole time. Some help they were.",
            effectDesc: "Our scientist snails are hard at work studying the ruins. The rest are working hard to support them.",
            cost: {
                science: 50000,
                crystal: 125000,
            },
            required: {
                upgrades: ["exploration", "unitedDetermination"],
            },
            effect: {
                incomeMultiplier: {
                    snail: 4,
                },
                resourceBoost: {
                    science: 4,
                },
            },
        },
        turtleInterrogation: {
            name: "Turtle Interrogation",
            desc: "Okay, so the turtles knew about these ruins all along? Surely they have to know SOMETHING.",
            researchedMessage: "The turtles told us that this place holds the source of the fading. Whatever past they had here, it brings about bad memories.",
            effectDesc: "There is still much to coax out of the turtles about the fading, but this will have to do for now.",
            cost: {
                science: 170000,
                kelp: 200000,
            },
            required: {
                upgrades: ["chaosTriangulation"],
            },
            effect: {},
        },
        steepedSharonium: {
            name: "Steeped Sharkonium",
            desc: "The material these machines are made of is similar to sharkonium, but different somehow. Investigation is needed.",
            researchedMessage: "Turns out that sharkonium that's fused here gains unique properties? Something to do with the 'chaos energy' being highly concentrated in this area?",
            effectDesc: "Supposedly, our sharkonium is better now. I don't know, ask the snails.",
            cost: {
                science: 200000,
                crystal: 10000,
                sand: 10000,
            },
            required: {
                upgrades: ["chaosTriangulation"],
                seen: ["sharkonium"],
            },
            effect: {
                incomeMultiplier: {
                    crystalMiner: 2,
                    sandDigger: 2,
                },
            },
        },
        resurfacedHope: {
            name: "Resurfaced Hope",
            desc: "The turtles may try to be emotionaly detached from those around them, but we can see the small glimmer of hope within them.",
            researchedMessage: "The turtles admitted that they wanted to hope again. More and more turtles join the snail's search for a solution.",
            effectDesc: "With our turtles actually invested in our success, their efficiency has skyrocketed.",
            cost: {
                science: 100000,
                kelp: 200000,
            },
            required: {
                upgrades: ["turtleInterrogation"],
            },
            effect: {
                incomeMultiplier: {
                    turtle: 4,
                    turtleLocator: 2,
                },
            },
        },
        sharkoniumBiteGear: {
            name: "Sharkonium Bite-Gear",
            desc: "The snails eagerly discuss the idea of collecting the faded fish swimming around. They say they just need some time and materials.",
            researchedMessage:
                "We were given some kind of bite implant and told to go try and catch fish. We're unsure how this is supposed to help, but we might as well try.",
            effectDesc:
                "We're able to catch the fish floating around! We can't eat them yet, but it's a start!",
            cost: {
                science: 500000,
                sharkonium: 200000,
            },
            required: {
                upgrades: ["chaosStormGear"],
            },
        },
        chaosStormGear: {
            name: "Chaos Storm-Gear",
            desc: "With our new material, our turtles believe they could develop gear to reach the center of the chaos energy storm, but it will take a lot of sacrifice.",
            researchedMessage:
                "Countless turtles threw their lives to the fading just for a chance at hope... we can't let their sacrifice go to waste.",
            effectDesc:
                "Thousands of turtles succumbed to the fading, but we've reached the core of the storm.",
            cost: {
                science: 400000,
                sharkonium: 40000,
                turtle: 2000,
            },
            required: {
                upgrades: ["steepedSharonium", "resurfacedHope"],
            },
        },
        sharkoniumHarnesses: {
            name: "Sharkonium Harnesses",
            desc: "Now that we can make gear to resist the fading, could we use said gear to help the faded sealife?",
            researchedMessage:
                "We've... somewhat succeeded? Whatever we've pulled out of the fading isn't a singular person anymore. They're afraid. I'm afraid too.",
            effectDesc:
                "We can bring the faded creatures back to reality, but...",
            cost: {
                science: 150000,
                sharkonium: 25000,
                wisp: 20,
            },
            required: {
                upgrades: ["chaosStormGear"],
                seen: ["wisp"],
            },
            events: ["chaoticEchoShiftShark"],
        },
        echoShifting: {
            name: "Echo Shifting",
            desc: "The echos shift between several different forms, but behave like sharks. Are those other forms just for show?",
            researchedMessage:
                "So, those who we've 'rescued' have always had the ability to change forms at will. They just acted like sharks since you were a shark. Plus, we hadn't asked.",
            effectDesc:
                "Our echos can change forms to produce different resources! This is bound to help!",
            cost: {
                science: 750000,
                wisp: 1000,
            },
            required: {
                seen: ["echo"],
                upgrades: ["sharkoniumHarnesses"],
            },
        },
        reorientation: {
            name: "Reorientation",
            desc: "Our echos are still trying to reorient themselves after having been in a state between reality for years. We should help.",
            researchedMessage: "We filled the echos in on everything. They seem less afraid, but some are still struggling to cope with the way their bodies work now.",
            effectDesc: "Having a better understanding of what's happened to them has helped our echos to become more productive.",
            cost: {
                wisp: 10000,
            },
            required: {
                seen: ["echo"],
                upgrades: ["sharkoniumHarnesses"],
            },
            effect: {
                incomeMultiplier: {
                    echo: 2,
                },
            },
        },
        tuningForks: {
            name: "Tuning Forks",
            desc: "Our echos are stuck between what could be and what is. Could we somehow move them closer to the 'is' part?",
            researchedMessage:
                "We have created a fork thingy. Our turtles can go around and use them to make our echos more real when needed.",
            effectDesc:
                "We can now assign turtle harmonizers to assist our echo friends attune themselves to reality!",
            cost: {
                science: 1250000,
                coral: 50000,
                wisp: 72000,
            },
            required: {
                upgrades: ["sharkoniumHarnesses"],
                seen: ["coral"],
            },
        },
        /* wispFiltering: {
            name: "Wisp Filtering",
            desc: "So, wisps are just motes of potential, right? Why do we have to get them from only fish?",
            researchedMessage: "The snails have derived a machine to get wisps by drawing them from the chaos storm!",
            effectDesc: "We can now create wisp cumulators. They're for cumulating wisps.",
            cost: {
                science: 1500000,
                coral: 10000,
                wisp: 50000,
            },
            required: {
                upgrades: ["engineering"],
                seen: ["coral"],
            },
        }, */
        coralCategorization: {
            name: "Coral Categorization",
            desc: "Our echos found this 'coral' stuff. We weren't aware of this before. Is it a plant? A weird rock? A snail?",
            researchedMessage: "Our botanists insist that coral aren't plants. Our geologists insist that coral aren't rocks. The malacologists refuse to comment about coral's snail-ness.",
            effectDesc: "Well, we know more about coral, mainly that they're a bunch of really small animals. Their exoskeleton seemed to somewhat resist the fading. Somewhat.",
            cost: {
                science: 1000000,
                coral: 1000,
            },
            required: {
                upgrades: ["echoShifting"],
                seen: ["coral"],
            },
            effect: {
                resourceBoost: {
                    coral: 2,
                },
            },
        },
        gateStudies: {
            name: "Gate Studies",
            desc: "So, we got to the center of the storm. What exactly IS this thing we found?",
            researchedMessage: "We have reason to believe that this structure was originally created for transportation. According to the turtles, a conflict from ages past preluded the fading.",
            effectDesc: "While made for transportation, this device appears to have been turned into a weapon long ago.",
            cost: {
                science: 10000000,
            },
            required: {
                upgrades: ["chaosStormGear"],
            },
        },
        otherworldManifestation: {
            name: "Otherworld Connection",
            desc: "Echos have been shifting into things that used to exist. Could they also shift into things that don't exist?",
            researchedMessage: "The most the echos have been able to manage are slight variations on their current forms. Still, this may prove useful in the future.",
            effectDesc: "Echos can modify their existing set of forms. This may be of use if further explored.",
            cost: {
                science: 4000000,
                wisp: 750000,
            },
            required: {
                upgrades: ["echoShifting", "tuningForks"],
            },
        },
        lobsterClawedShark: {
            name: "Clawed Shark Forms",
            desc: "Harness the imprint of ambitious potential within the surrounding current to improve our echos' shark forms.",
            researchedMessage:
                "Our echos' shark forms have a pair of crab-like claws now which they use to collect clams. They're carefree, but don't seem to know why.",
            effectDesc:
                "While in their shark form, echos now use a pair of claws to collect clams.",
            cost: {
                wisp: 1000000,
                clam: 200000000,
            },
            required: {
                upgrades: ["otherworldManifestation"],
            },
            events: ["chaoticEnhanceSharkShift"],
        },
        dolphinFinnedRay: {
            name: "Finned Ray Forms",
            desc: "Harness the imprint of prideful showboating within the surrounding current to improve our echos' ray forms.",
            researchedMessage:
                "Ray shaped echos now have a fin on the top of their head, along with what they call a blowhole. They're also now obsessed with coral for some reason.",
            effectDesc:
                "Echos who've shifted into rays collect coral now. They've also developed a massive ego and keep pestering us to look at their coral sculptures.",
            cost: {
                sand: 2000000,
                coral: 50000,
            },
            required: {
                upgrades: ["otherworldManifestation"],
            },
            events: ["chaoticEnhanceRayShift"],
        },
        urchinSpikedCrab: {
            name: "Spiked Crab Forms",
            desc: "Harness the imprint of singleminded desire within the surrounding current to improve our echos' crab forms.",
            researchedMessage:
                "When our echos are crabs, they also get spikes on their body. Their intellect drops sharply, but they also collect kelp along with crystals and coral.",
            effectDesc:
                "Our echos now collect kelp while in crab form. They also have spikes, but don't seem to use them for anything.",
            cost: {
                crystal: 50000000,
                kelp: 20000000,
            },
            required: {
                upgrades: ["otherworldManifestation"],
            },
            events: ["chaoticEnhanceCrabShift"],
        },
        gateRepairBiofuel: {
            name: "Gate Repair: Biofuel",
            desc: "Currently, the gate is being powered by some kind of feedback loop involving chaos energy. We'll need to find a less destructive fuel source.",
            researchedMessage: "Making kelp-based fuel took longer then expected, due to the snails being worried about something called CO2. Our botanists insist they can 're-capture' the CO2 by growing more kelp.",
            effectDesc: "As it turns out, kelp-based biofuel powers machines better than whatever we had been using before!",
            cost: {
                science: 20000000,
                kelp: 500000000,
            },
            required: {
                upgrades: ["gateStudies"],
            },
            effect: {
                incomeMultiplier: {
                    snailBotanist: 8,
                    // wispCumulator: 2,
                    crystalMiner: 2,
                    sandDigger: 2,
                    autoTransmuter: 2,
                },
            },
        },
        gateRepairCrystalFocus: {
            name: "Gate Repair: Crystal Focus",
            desc: "The focusing device used to direct the chaos energy has been ripped out. Let's make a new, hopefully better one!",
            researchedMessage: "The geologists struggled to get juuuust the right cut on their new focus. Turns out the issue was residual snail slime lingering on the focus prototypes.",
            effectDesc: "We may have wasted a lot of crystals, but these leftover focuses can be reused in clam fusion!",
            cost: {
                science: 10000000,
                crystal: 1000000000,
            },
            required: {
                upgrades: ["gateStudies"],
            },
            effect: {
                incomeMultiplier: {
                    snailGeologist: 4,
                },
                customEffect(background) {
                    return `${sharktext.getResourceName("clam", false, 2, background)} to ${sharktext.getResourceName(
                        "crystal",
                        false,
                        2,
                        background,
                    )} conversion effectiveness ×5`;
                },
            },
        },
        gateRepairCoralCoils: {
            name: "Gate Repair: Coral Coils",
            desc: "There are these bizzare components made of coral and sand that have been ripped out of the gate. They're probably important.",
            researchedMessage: "Meters upon meters of glass coated coral have been installed in order to direct and contain chaos energy. We made too much, so the rest is being used to improve the echos' harnesses!",
            effectDesc: "We've implemented our extra coral 'wires' in our echo harness design, boosting its effectiveness.",
            cost: {
                coral: 500000000,
                sand: 1000000000,
            },
            required: {
                upgrades: ["gateStudies"],
                seen: ["coral"],
            },
            effect: {
                incomeMultiplier: {
                    echo: 8,
                },
            },
        },
        recontainChaos: {
            name: "Recontain Chaos",
            desc: "The gate no longer produces chaos energy, but there's still an abundance of it in the surrounding current. Maybe we can send the energy back through the gate.",
            researchedMessage: "The gate hums to life, drawing in the surrounding chaos energy. The storm has begun to dissipate. The frenzy watches on in awe. We did it, we really did it.",
            effectDesc: "We activated the gate, slowly absorbing any remaining chaos energy. Perhaps now the world can begin to heal.",
            cost: {
                science: 2000000000,
                wisp: 500000000000,
            },
            required: {
                upgrades: ["gateRepairBiofuel", "gateRepairCoralCoils", "gateRepairCrystalFocus"],
                seen: ["wisp"],
            },
        },
    },
    shore: {
        /* template: {
            name: "Upgrade Template",
            desc: "This is the text in the lab button...",
            researchedMessage: "...and this is the one that appears in the log!",
            effectDesc: "This one, however, is the text that goes next to the buttons.",
            cost: { },
            required: { },
            effect: { },
            events: [],
        }, */
        /// ///// BASICS /////////////////////////////
        flee: {
            name: "Flee",
            desc: "There's a gap! A clear space!",
            researchedMessage: "We managed to make it out of the eye of the barrage, and into a less violent clearing. Although, it's a bit... long. Also, there are these small green growths...?",
            effectDesc: "We found a (very long) place to take a rest. We're not bombarded with rough sand as strongly as before, but still slowly peppered. It also has these strange green things.",
            cost: {
                fish: 250,
            },
            // events: ["shoreGiveSeagrass", "shoreNarrowSpace", "shoreWipeSandstormSand"],
        },
        crystalBite: {
            name: "Crystal Bite-Gear",
            desc: "Bite the crystals we have into something to help biting!",
            researchedMessage: "Weird teeth-wear has been developed, and sharks can now catch fish better as a result.",
            effectDesc: "Sharks are twice as effective with their new biting gear. Turns out they work better outside the mouth!",
            cost: {
                science: 50,
                fish: 100,
                crystal: 5,
            },
            required: {
                seen: ["science"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                },
            },
        },
        crystalScoop: {
            name: "Crystal Scoops",
            desc: "Design funny looking holdy-things for the crabs!",
            researchedMessage: "Our crabs used to brush aside the sand to look for crystals - now they can scoop it! Scoopy scoop.",
            effectDesc:
                "Crabs are twice as effective at digging for crystals. The crabs are overjoyed to hold these tiny tools with their tiny claws.",
            cost: {
                science: 50,
                crystal: 10,
            },
            required: {
                seen: ["science"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 2,
                },
            },
        },
        crystalContainer: {
            name: "Crystal Containers",
            desc: "Make weird bottle things from the crystals we have. Maybe useful??",
            researchedMessage: "Well, things can go into these containers that aren't water. This makes science easier!",
            effectDesc: "Scientists are twice as effective at making with the science.",
            cost: {
                science: 100,
                crystal: 50,
            },
            required: {
                seen: ["science"],
            },
            effect: {
                incomeMultiplier: {
                    scientist: 2,
                },
            },
        },
        /* murkAssessment: {
            name: "Murk Assessment",
            desc: "What is that sandy cloud around us? What does it do? We should check it out.",
            researchedMessage: "It's a sandstorm. To say it's torture is an understatement.",
            effectDesc: "If we ever escape this... this barrage, we'll never go near it again.",
            cost: {
                shark: 10,
                ray: 10,
                crab: 5,
            },
            required: {
                upgrades: ["crystalContainer"],
                seen: ["sand", "roughSand"],
            },
            effect: {
                resourceBoost: {
                    roughSand: 100,
                },
            },
        },
        fleeBarrage: {
            name: "Flee Barrage",
            desc: "Forget the tools, this sandstorm will kill us all. We need to leave.",
            researchedMessage: "No. No, no, no. There must be an exit. There must be!",
            effectDesc: "Every search for a clear space yielded nothing.",
            cost: {
                shark: 3,
                ray: 3,
                scientist: 3,
            },
            required: {
                upgrades: ["crystalContainer"],
            },
            effect: {},
        },
        justPushFurtherLol: {
            name: "Our Only Choice...",
            desc: "...is to push forward.",
            researchedMessage: "It worked. It worked. I can't believe it.",
            effectDesc: "We burst into a clear space. It's wide, but disappointingly narrow.",
            cost: {
                scientist: 1,
                shark: 1,
                ray: 1,
            },
            required: {
                upgrades: ["fleeBarrage"],
            },
            effect: { resourceBoost: { roughSand: -100 } },
            events: ["shoreGiveCoral", "shoreGiveSeagrass"]
        }, */
        statsDiscovery: {
            name: "Storage Caverns",
            desc: "It's about time to start moving the stores we have to a better place. We've found one but it needs setting up.",
            researchedMessage:
                "All the goods we've acquired are now being stored and itemised in a mostly flooded cavern system. We're organized! Sort of!",
            effectDesc: "By storing things in a centralised location, we now finally have an idea of what we're doing...sort of.",
            cost: {
                science: 150,
            },
            required: {
                upgrades: ["crystalContainer"],
            },
        },
        underwaterChemistry: {
            name: "Underwater Chemistry",
            desc: "With the weird bottles, we can now put things and other things into them and see what happens.",
            researchedMessage: "Well, nothing useful was determined, but if we keep on doing it we make tremendous leaps for science!",
            effectDesc: "Scientists are twice as effective with their new chemical insights.",
            cost: {
                science: 200,
                crystal: 50,
            },
            required: {
                upgrades: ["crystalContainer"],
            },
            effect: {
                incomeMultiplier: {
                    scientist: 2,
                },
            },
        },
        seabedGeology: {
            name: "Sand Geology",
            desc: "Study the floor of the clearing to determine the rough, coarse, shifting secrets it contains.",
            researchedMessage: "Not only did we find a whole bunch of weird things, we found that there was more sand!",
            effectDesc: "Scientists and crabs are twice as effective with their understanding of the seabed and its varieties of sediment.",
            cost: {
                science: 250,
                crystal: 750,
            },
            required: {
                upgrades: ["crystalContainer"],
            },
            effect: {
                incomeMultiplier: {
                    scientist: 2,
                    crab: 2,
                },
            },
        },
        /* thermalVents: {
            name: "Thermal Vents",
            desc: "Investigate the sandy pits that just seem to keep on heating things up.",
            researchedMessage: "This is a wondrous, unending source of heat! Something good must come from this.",
            effectDesc: "A power source for future technologies has been discovered.",
            cost: {
                science: 300,
                sand: 1000,
            },
            required: {
                upgrades: ["seabedGeology"],
            },
        }, */
        sunPower: {
            name: "Sun Power",
            desc: "The caracaras don't retrieve crystals out in the open because they're too hot. Could we use this for something?",
            researchedMessage: "It's the sun! Heat from the sun falls to the planet and makes things hot. Crystals retain this heat well. If only we knew what do do with it...",
            effectDesc: "A power source for future technologies has been discovered.",
            cost: {
                science: 300,
                sand: 1000,
            },
            required: {
                upgrades: ["sunObservation"],
                seen: ["caracara"],
            },
        },

        /// ///// BIOLOGIES //////////////////////////
        biology: {
            name: "Biology",
            desc: "What is a shark? What is inside a shark, except for large amounts of fish?",
            researchedMessage: "With a new understanding of their own biology, sharks can now specialise in the manufacture of new sharks.",
            effectDesc:
                "Sharks are twice as effective, and nurse sharks can be bought. Did you know shark eggs don't actually form just because a shark wills them to exist?",
            cost: {
                science: 25000,
            },
            required: {
                upgrades: ["underwaterChemistry", "agriculture"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                },
            },
        },
        crabBiology: {
            name: "Crab Biology",
            desc: "Crabs are a mystery. They keep to themselves and dig up crystals or tear up grass. What is even up with that? What ARE crabs??",
            researchedMessage:
                "It turns out crabs are friendly crustaceans that have revealed to the sharks the secrets of crab generation. It involves eggs, or something. Squirmy eggs.",
            effectDesc:
                "Crabs and stabilizer crabs are four and two times as effective, respectively, and crab broods are available. Crabs are alright but they are also sort of terrifying and weird. Good thing they're on our side!",
            cost: {
                science: 30000,
                seagrass: 1750,
            },
            required: {
                upgrades: ["biology"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 4,
                    stabilizer: 2,
                },
            },
        },
        xenobiology: {
            name: "Xenobiology",
            desc: "This seagrass stuff is mostly just green or whatever, but what are these THINGS growing on it?",
            researchedMessage: "Flowers! What does that even mean!? Further research required. It could be such a benefit for science!",
            effectDesc: "We can now dissect seagrass flowers to further the cause of science.",
            cost: {
                science: 1250,
                seagrass: 500,
            },
            required: {
                upgrades: ["agriculture"],
                seen: ["seagrass"],
            },
        },
        mudskipperBurrowing: {
            name: "Mudskipper Burrows",
            desc: "The mudskippers want to tell us something. Something about eggs. And sand.",
            researchedMessage: "Strange. So apparently, these fish can now dig burrows to flail around in and lay eggs. Whose idea was this?",
            effectDesc: "Mudskipper burrows can now be dug, and the mudskippers themselves work twice as fast. Time to get on with other things.",
            cost: {
                fish: 75000,
                sand: 500,
            },
            required: {
                upgrades: ["crystalArmour", "biology"],
                seen: ["mudskipper", "sand"],
            },
            effect: {
                incomeMultiplier: {
                    mudskipper: 2,
                },
            },
            // events: ["shoreRaiderRally"],
        }, // takes place in very narrow place

        /// ///// SHARKONIUM AND HARDBARK LINES //////
        /* transmutation: {
            name: "Transmutation",
            desc: "By heating things up and doing science things to them, maybe new things can be made!",
            researchedMessage: "A new form of material has been discovered! It was named after its discoverer, Dr. Sharkonium, before he died.",
            effectDesc: "Enables transmutation of some random junk we have lying around into sharkonium, material of the future.",
            cost: {
                science: 4000,
                crystal: 1500,
                sand: 15000,
            },
            required: {
                upgrades: ["thermalVents", "underwaterChemistry"],
            },
        },
        automation: {
            name: "Automation",
            desc: "Using sharkonium, we can make things to do things so we don't have to do the things!",
            researchedMessage: "Now we don't have to do all the work, machines can do it for us! Future!!",
            effectDesc: "Machines can be built to supplement population duties. This is efficient.",
            cost: {
                science: 3500,
                sharkonium: 250,
            },
            required: {
                upgrades: ["transmutation"],
            },
        },
        engineering: {
            name: "Engineering",
            desc: "The mudskippers are asking why our machines need so many parts. They're annoying, but they have a point.",
            researchedMessage: "Thanks to some improved, simpler models, our machines are twice as effective! <i>We</i> even figured out a new model!",
            effectDesc: "Machines are twice as effective. Auto-transmuters are now possible to create, too! All our own work, of course.",
            cost: {
                science: 5000,
                sharkonium: 1750,
            },
            required: {
                upgrades: ["automation"],
                seen: ["fishMachine", "crystalMiner"/* , "sandDigger" *//* ],
            },
            effect: {
                incomeMultiplier: {
                    crystalMiner: 2,
                    fishMachine: 2,
                    // sandDigger: 2,
                },
            },
        },
        iterativeDesign: {
            name: "Iterative Design",
            desc: "The machines are useful, but they're still a bit too complex. We should ask the mudskippers what to do.",
            researchedMessage: "They run better than ever now! The mudskippers say we all should learn from our mistakes. The caracaras hint we make a lot of them.",
            effectDesc: "With a little help, all shark machines run twice as fast. Again! Scientists are 4 times faster as well.",
            cost: {
                science: 15000,
                sharkonium: 17500,
            },
            required: {
                upgrades: ["engineering", "recyclerDiscovery"],
            },
            effect: {
                incomeMultiplier: {
                    crystalMiner: 2,
                    fishMachine: 2,
                    // sandDigger: 2,
                    autoTransmuter: 2,
                    scientist: 4,
                },
            },
        }, */ // takes place in the safehold
        hardbarkCoating: {
            name: "Driftwood Coating",
            desc: "The mudskippers say the way we use our crystals reminds them of something from their oral tales.",
            researchedMessage: "Hardbark can now be made...it's just as primitive as they are. It's literal driftwood coated in crystal.",
            effectDesc: "Hardbark can now be crafted via the ridiculously simple process of coating driftwood in molten crystal. Pathetic.",
            cost: {
                science: 50000,
                crystal: 250,
                driftwood: 150,
            },
            required: {
                upgrades: ["mudskipperContact", "newRaiderTruce"],
                seen: ["driftwood", "crystal"/*, "sharkonium" */],
            },
            // effect: { },
        },
        puppetAssembly: {
            name: "Puppet Assembly",
            desc: "The mudskippers say these sticks of hardbark have a use. How???",
            researchedMessage: "Puppets. Big puppets, piloted from the inside. Could this be any simpler? Sure, one of them uses our lasers to make crystals, but <i>puppets?</i>",
            effectDesc: "Frenzy members can now pilot puppets made of hardbark sticks tied together with seagrass. Whose idea was this again?",
            cost: {
                science: 50,
                hardbark: 25,
            },
            required: {
                upgrades: ["hardbarkCoating", "laserRays"],
                seen: ["hardbark"],
            },
            // effect: { },
        },
        fixModels: {
            name: "Fix Puppet Models",
            desc: "The mudskipper mechanics say that their puppets could be simpler. Is that possible for a bundle of sticks?",
            researchedMessage: "The puppets, with simpler designs, are twice as effective now. There's also a safe design for a hardbark-making puppet, now...",
            effectDesc: "Both mudskipper puppets are twice as effective, and hardbark smiths can now be assembled.",
            cost: {
                science: 500,
                hardbark: 75,
            },
            required: {
                upgrades: ["puppetAssembly"],
                seen: [/* "seagrassPicker", */"driftwoodSnarer", "shoreQueller"],
            },
            effect: {
                incomeMultiplier: {
                    // seagrassPicker: 2,
                    driftwoodSnarer: 2,
                    shoreQueller: 2,
                },
            },
        },
        puppetTeaching: {
            name: "Puppet Teaching",
            desc: "The walls of the safehold are covered in artistic murals. The mudskippers think they might be able to clarify what they mean.",
            researchedMessage: "Study and research on said murals has revealed ancient secrets that not only made the puppets insanely more efficient, but has also resulted in puppet mentoring. Not bad.",
            effectDesc: "All puppets run SO MUCH FASTER. It's surprising how well they can work! Oh, and puppet mentors can be trained now.",
            cost: {
                science: 5000,
                hardbark: 150,
            },
            required: {
                upgrades: ["farExploration"],
                seen: ["caracara", "hardbarkSmith"],
            },
            effect: {
                incomeMultiplier: {
                    // seagrassPicker: 2,
                    driftwoodSnarer: 100,
                    shoreQueller: 100,
                    hardbarkSmith: 100,
                },
                // addRoughSandIncome: {
                //     shoreQueller: -0.0002,
                // },
            },
        }, // takes place in the safehold

        /// ///// RECYCLER ///////////////////////////
        recyclerDiscovery: {
            name: "Recycler",
            desc: "Inspect and restart the giant machine covered in a black crust of dried paste.",
            researchedMessage:
                "Seems like the citizens here used a terrifying machine that consumes anything that swims near it to make new resources. It's scary, but seems very useful.",
            effectDesc: "Allows recycling of materials by virtue of a horrifying mechanical maw that consumes all that ventures near it. Future?",
            cost: {
                science: 75000,
                sharkonium: 25000,
            },
            required: {
                upgrades: ["farExploration"],
            },
        }, // takes place in the safehold
        superprocessing: {
            name: "Superprocessing",
            desc: "The recycler doesn't seem to be meant for millions of fish at once. Seeing as that transaction is fairly common, we should probably do something about it.",
            researchedMessage: "Eureka! If we make the big things bigger, and the grinders grindier, we can process way more material at once!",
            effectDesc:
                "The recycler's efficiency only starts dropping at 10 million material inserted at once, instead of 100 thousand. The base efficiency is now 100%.",
            cost: {
                science: 1e6,
                sharkonium: 5e5,
                junk: 1e6,
            },
            required: {
                upgrades: ["recyclerDiscovery"],
            },
        }, // takes place in the safehold

        /// ///// ACT ONE: very narrow place /////////
        /* crabDisappearance: {
            name: "Crab Disappearance",
            desc: "The crabs keep on disappearing from sight, only to seemingly come back safe with more crystals. What's going on?",
            researchedMessage: "There's... there's a place above the ocean? And crystals grow there?",
            effectDesc:
                "Crabs now retrieve twice as many crystals from their excursions to this 'beyond'.", // originally this was supposed to add driftwood income to them; 'crabs can now retrieve driftwood from their excursions to the beyond'.
            cost: {
                science: 115,
                crab: 5,
            },
            required: {
                upgrades: ["crystalContainer", "seabedGeology", "justPushFurtherLol"],
                seen: ["crab", "crystal"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 2,
                },
            },
        }, */
        driftwoodAnalysis: {
            name: "Driftwood Analysis",
            desc: "Analyse the thin, flaky brown things that float on top of the water.",
            researchedMessage: "It's flaky, that's for sure. It's quite brittle as well, and it tastes funny.",
            effectDesc: "Catching driftwood is now a thing. We're very bad at it.",
            cost: {
                science: 10000,
            },
            required: {
                upgrades: ["sunObservation"],
            },
            // events: ["shoreGiveDriftwood"],
        },
        mudskipperContact: {
            name: "Mudskipper Capture",
            desc: "Word is going round of these brown fish that escape the frenzy by... fleeing to the beyond. We must capture one of these things. For science!",
            researchedMessage: "It was very scared. A lot of gibbering. But its mouth... perfect for catching driftwood...",
            effectDesc: "Word has gone round, and mudskippers can now stay alive for the small fee of catching driftwood for us.",
            cost: {
                science: 25000,
                driftwood: 40,
            },
            required: {
                upgrades: ["driftwoodAnalysis"],
                seen: ["driftwood"],
            },
            // effect: { },
        },
        crystalArmour: {
            name: "Crystal Armour",
            desc: "The muddy fish or whatever dry out so quickly... how can we make them stay moist?",
            researchedMessage: "The solution: moisture-retaining armour! Now they can get more driftwood!",
            effectDesc: "With their new moisture-retaining armour, mudskippers are twice as effective at retrieving driftwood.",
            cost: {
                science: 50000,
                crystal: 500,
            },
            required: {
                upgrades: ["mudskipperContact"],
                seen: ["mudskipper"],
            },
            effect: {
                incomeMultiplier: {
                    mudskipper: 2,
                },
            },
        },
        newRaiderTruce: {
            name: "Raider Truce",
            desc: "Set aside a portion of our resources for these raiders so they'll stop raiding us.",
            researchedMessage: "So, they stopped raiding us. They also sent five of their own to talk to us. They call themselves 'caracaras', and hooboy, do they seem haughty.",
            effectDesc: "The truce was a success, and caracaras can now offer their services to hunt us fish and get us... safe sand.",
            cost: {
                fish: 25000,
            },
            required: {
                upgrades: ["statsDiscovery", "agriculture", "mudskipperBurrowing"],
            },
            events: ["shoreRaidersAintRallying"],
        },
        crystalTalons: {
            name: "Crystal Talon-Gear",
            desc: "The caracaras want something from us. The gleam in their eyes is unsettling.",
            researchedMessage: "The new talon-gear the caracaras wear are exceptionally good at hunting fish and scooping sand!.",
            effectDesc: "Caracaras are twice as effective at retrieving fish and sand with their talon-gear.",
            cost: {
                crystal: 10,
                science: 175,
            },
            required: {
                upgrades: ["newRaiderTruce"],
                seen: ["caracara"],
            },
            effect: {
                incomeMultiplier: {
                    caracara: 2,
                },
            },
        },
        agriculture: {
            name: "Agriculture",
            desc: "We've noticed that the sand around these strange green growths are oddly stable.",
            researchedMessage:
                "It seems like this seagrass gets all into the sand and supports its integrity. We're gonna need a lot of this stuff, so we've delegated crabs to plant it and plots of sand to mass-grow it in.",
            effectDesc: "Seagrass farms and stabilizer crabs are now available. Stability!",
            cost: {
                // seagrass: 150,
                seagrass: 25,
            },
            required: {
                upgrades: ["sunObservation"],
            },
            effect: {
                addSandIncome: {
                    seagrass: 0.0000001,
                },
                addRoughSandIncome: {
                    seagrass: -0.0000001,
                },
            },
        },
        strategicStabilization: {
            name: "Strategic Stabilization",
            desc: "Having crabs plant seagrass is nice, but we're struggling to remember where we planted it.",
            researchedMessage: "We told the crabs to plant their seagrass in one spot, and it started growing a lot better. Turns out that planting it on softer sand is beneficial!",
            effectDesc: "We can now put a bunch of seagrass and sand together in a pile to make a seagrass farm. More seagrass!",
            cost: {
                science: 6000,
                sand: 2500,
                seagrass: 1000,
            },
            effect: {
                incomeMultiplier: {
                    stabilizer: 2,
                },
            },
            required: {
                upgrades: ["agriculture"],
                seen: ["stabilizer"],
            },
        },
        sunObservation: {
            name: "Sun Observation",
            desc: "We must determine what is with the very bright orb in the sky above the water.",
            researchedMessage: "Shark science has discovered the sun! It has also discovered that looking directly into the sun hurts.",
            effectDesc:
                "Scientists are twice as effective. Is a sun's worth many fish? We can see a sun, but where is it really? And what is it made of?",
            cost: {
                science: 7500,
            },
            required: {
                upgrades: ["underwaterChemistry"],
            },
            effect: {
                incomeMultiplier: {
                    scientist: 2,
                },
            },
        },
        laserRays: {
            name: "Lasers",
            desc: "Using arcane shark mystery science, capture the heat of the sun for powerful usage.",
            researchedMessage: "The sun's heat can be used to charge lasers that fuse sand into crystal! Future!",
            effectDesc: "Lasers can now be used to burn the very sand to glassy crystal.",
            cost: {
                science: 100,
                sand: 5000,
                crystal: 100,
            },
            required: {
                upgrades: ["thermalVents"],
            },
        }, // maybe? 22/9/26: no, they make shore quellers redundant
        // 5/11/2026: they can be prereqs for manual lasers, however
        memorization: {
            name: "Memorization",
            desc: "The mudskippers yap a lot about their oral tales and don't seem to know how to shut up. But they do have better memories than ours.",
            researchedMessage: "If we drill our research into their brains, mudskippers can repeat the things we forget. Useful.",
            effectDesc: "Mudskippers can learn shark research, and regurgitate it upon command. Scientists are four times faster now.",
            cost: {
                science: 150,
                mudskipper: 10,
            },
            required: {
                upgrades: ["mudskipperBurrowing"],
            },
            effect: {
                incomeBoost: {
                    scientist: 4,
                },
            },
        },
        breedingBurrows: {
            name: "Birth Burrows", // hospital burrows, maybe?
            desc: "Mudskippers multiply like plants while our nurses and broods suffer. What's the deal?",
            researchedMessage: "Turns out these burrows of theirs shield them from rough sand. We've constructed some for our breeders already, and now they raise five times as many creatures as they used to.",
            effectDesc:
                "Breeders now live in burrows, where they're shielded from the storm. They work five times as efficiently as a result. Safety!",
            cost: {
                science: 7500,
                sand: 25000,
            },
            required: {
                upgrades: ["mudskipperBurrowing"],
                seen: ["nurse", "maker", "brood", "burrow"],
            },
            effect: {
                incomeMultiplier: {
                    nurse: 5,
                    // maker: 5,
                    brood: 5,
                },
            },
        },
        sandSifting: {
            name: "Sand Sifting",
            desc: "Our farms don't produce as much seagrass as we'd like them to. The grass itself seems fine, so it's probably the sand.",
            researchedMessage: "If we separate the normal sand from the rough sand in a big holey bowl, we can grow twice as much seagrass!",
            effectDesc: "Sifting now separates ideal sand from unideal sand. The farms grow twice as much now.",
            cost: {
                science: 7500,
                sand: 35000,
                seagrass: 350,
            },
            required: {
                upgrades: ["agriculture"],
                seen: ["seagrassFarm"],
            },
            effect: {
                incomeMultiplier: {
                    seagrassFarm: 2,
                },
            },
        },
        /// ///// EXPLORATIONS ///////////////////////
        exploration: {
            name: "Tunnel Expedition",
            desc: "Explore the dark, mysterious tunnel in the eastern area.",
            researchedMessage: "The tunnel was long and dimly lit by crystals in the walls, but free of rough sand. At its end was a large latch, and above it... something else.",
            effectDesc: "Expeditions into the tunnel found reserves of crystal embedded in the wall, as well as a large latch with a ruined, tentacled creature above it.",
            cost: {
                science: 10000,
                fish: 50000,
            },
            required: {
                upgrades: ["fixModels"],
            },
            effect: {
                incomeMultiplier: {
                    crab: 4,
                },
            },
        },
        farExploration: {
            name: "Safehold Entry",
            desc: "Swim through the latch. Enter the safehold.",
            researchedMessage: "We now have a secondary base of operations: the safehold. It's big, and round, and... has even haughtier caracaras.",
            effectDesc: "The safehold. Ruins of a former city lie here, enough to take about half of us. It's roomy, but the only downside is that this is the place where the more pompous caracaras live.",
            cost: {
                science: 12000,
                fish: 125000,
            },
            required: {
                upgrades: ["exploration"],
                seen: ["safeholdSentinel", "caracara"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                },
            },
        },
        gateDiscovery: {
            name: "Ruined Structure Exploration",
            desc: "An expedition into the ruined structure at the far end of the safehold.",
            researchedMessage: "The structure is mostly derelict and falling to pieces, but inside it was a strange gate of sorts. The mudskippers said it reminded them of something.",
            effectDesc: "Something otherworldly loomed within the structure.",
            cost: {
                science: 1e6,
                shark: 1000,
                fish: 2500000,
            },
            required: {
                upgrades: ["farExploration"],
            }, // takes place in the safehold
        },
        /// ///// ACT TWO: the safehold //////////////
        /* raiderTruce: {
            name: "Raider Truce",
            desc: "Try and make peace with these beyond-swimming raiders that stole our fish.", // by giving them more fish
            researchedMessage: "They accepted the truce, but we're not sure they like us. They call themselves caracaras, and we asked for their services.",
            effectDesc: "The truce was a success, and upon our... request, these caracaras will retrieve crystals and hunt fish for us.",
            cost: {
                fish: 2500000,
            },
            required: {
                upgrades: ["farExploration"],
            },
            // effect: { }, // I just had a cool idea for a 'truce' resource that boosts income, but nah -- Three Eels
        }, */
        documentation: {
            name: "Documentation",
            desc: "The mudskippers have a lot of oral tales, and now, research, but they never write any of it down.",
            researchedMessage: "We introduced the concept of writing to them. They seemed a little confused about it, but now they work six times faster.",
            effectDesc: "Mudskippers have been taught the art of the written language. We should've done this way earlier.",
            cost: {
                driftwood: 15000,
                science: 1e7,
            },
            required: {
                upgrades: ["farExploration"],
            },
            effect: {
                incomeBoost: {
                    mudskipper: 6,
                },
            },
        },
        discoveryRelay: {
            name: "Research Relay",
            desc: "We must get back to the shorefront about all of this.",
            researchedMessage: "Turns out they've made progress there too! Frenzy members, puppets, and stabilizers are all four times as effective thanks to new research.",
            effectDesc: "Our exchanged research resulted in frenzy members, puppets, and stabilizers being four times as effective. Things are looking up.",
            cost: {
                science: 5e6,
                crystal: 600,
                fish: 1200,
            },
            required: {
                upgrades: ["farExploration"],
                seen: ["caracara"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 4,
                    crab: 4,
                    mudskipper: 4,
                    caracara: 4,
                    seagrassPicker: 4,
                    driftwoodSnarer: 4,
                    shoreQueller: 4,
                    hardbarkSmith: 4,
                    stabilizer: 4,
                },
            },
        },
        /* betterGeology: {
            name: "Improved Geology",
            desc: "At the shorefront, the rays couldn't make learn as much about sand as they'd have liked to. Since the ground here is safer, we'll give it another shot.",
            researchedMessage: "There's a lot about sand we didn't know! Did you know that sand isn't normally rough?",
            effectDesc: "With their new and improved definition of geology, rays and ray makers work twice as efficiently.",
            cost: {
                science: 2e7,
                sand: 5e6,
            },
            required: {
                upgrades: ["farExploration"],
            },
            effect: {
                incomeMultiplier: {
                    ray: 2,
                    maker: 2,
                },
            },
        }, */
        biologyTrade: {
            name: "Biology Trade",
            desc: "To solidify the truce, the caracaras want a... freshly-dead shark.",
            researchedMessage: "...they got really into it. But we got a dead caracara too, and now we understand each other twice as much, so... yay...?",
            effectDesc: "With our new... inside knowledge on each other, sharks and caracaras work twice as effectively. We'll never forget this...",
            cost: {
                shark: 1,
                science: 5e6,
            },
            required: {
                upgrade: ["farExploration"],
                seen: ["caracara"],
            },
            effect: {
                incomeMultiplier: {
                    shark: 2,
                    scientist: 2,
                    nurse: 2,
                    caracara: 2,
                },
            },

        },
        seagrassAttention: {
            name: "Seagrass Interest",
            desc: "The caracaras have been taking some interest in our seagrass. What's going on?",
            researchedMessage: "Apparently, they've <i>seen</i> seagrass before. Except that it's been dried up on a beach. But the scientists can find a way to rejuvenate the grass, and in the meanwhile, caracara connoisseurs are a thing.",
            effectDesc: "Caracara connoisseurs can retrieve shrivelled-up seagrass from beaches to return to our scientists.",
            cost: {
                science: 2e5,
            },
            required: {
                upgrades: ["researchRelay", "biologyTrade"],
            },
            // effect: {},
        },
        beyondwalkerPairing: {
            name: "Beyondwalker Pairing",
            desc: "The caracaras say there's a lot of driftwood further in the beyond. But who'll take the mudskippers there?",
            researchedMessage: "The solution was proposed by the caracaras - a caracara takes a mudskipper in its claws and flies off. Revolutionary!",
            effectDesc: "Retrieval duos can be formed to fly out and retrieve more driftwood. It's unnerving how well the mudskippers and caracaras get along together.",
            cost: {
                science: 3e5,
                fish: 1e5,
            },
            required: {
                upgrades: ["seagrassAttention"],
            },
            // effect: {},
        },
        skySwimming: {
            name: "Sky Swimming",
            desc: "The caracaras move through the sky similarly to how we move through water. They're graceful enough, but they could use some tricks.",
            researchedMessage: "We had to adapt the tricks (sky is apparently very insubstantial), but it worked. Caracaras are four times as efficient now!",
            effectDesc: "Using slightly altered arcrobatic movements, caracaras and their professions now get four times as much stuff.",
            cost: {
                science: 2e7,
            },
            required: {
                upgrades: ["beyondwalkerPairing"],
                seen: ["caracara"],
            },
            effect: {
                incomeMultiplier: {
                    caracara: 4,
                    retrievalDuo: 4,
                    connoisseur: 4,
                },
            },
        },
        platformExpansion: {
            name: "Platform Expansion",
            desc: "The platforms where the retrieval duos gather seem to be curating quite the array of shared tips and tricks...",
            researchedMessage: "Exchange stations are now a thing! The frenzy gathers here to report the latest cartography, breakthroughs, and drama-- events. The latest events.",
            effectDesc: "The retrieval duos' platforms have been expanded into exchange stations, which boost the effectiveness of the frenzy due to the knowledge shared.",
            cost: {
                science: 3e5,
                driftwood: 1e5,
            },
            required: {
                upgrades: ["beyondwalkerPairing"],
                seen: ["retrievalDuo"],
            },
            // effect: {},
        },
        taleHeeding: {
            name: "Tale Reading",
            desc: "The mudskippers have been sorting through their old oral tales we've written down, and they realised something.",
            researchedMessage: "Quite a few of the tales mention or concern a crustacean-like 'creature of crystalline wood' whose carapace could withstand the storm. After piecing together the various parts, we have an idea...",
            effectDesc: "We've developed a schematic for a puppet to venture into the sandstorm. We call it the Barrage Braver.",
            cost: {
                science: 3e5,
                hardbark: 7e7,
            },
            required: {
                upgrades: ["discoveryRelay"],
            },
        },
        intelInPuppets: {
            name: "Analyse Puppets",
            desc: "The puppets have always been a bit strange, but they've been acting bizarrely as of lately.",
            researchedMessage: "Turns out, their similarity to the Barrage Braver means they receive some of its intel! Incredible! Puppets and mentors work twice as efficiently now, thanks to this breakthrough.",
            effectDesc: "Research concluded that the puppets' kinship to the Braver allows them to receive its intel. They work twice as efficiently now, along with the mentors.",
            cost: {
                science: 3e5,
                crystal: 1e5,
            },
            required: {
                upgrades: ["taleHeeding"],
                seen: ["barrageBraver"],
            },
            effect: {
                addIntelIncome: {
                    // seagrassPicker: 0.000005,
                    driftwoodSnarer: 0.000005,
                    shoreQueller: 0.000005,
                    hardbarkSmith: 0.000005,
                },
                incomeMultiplier: {
                    // seagrassPicker: 2,
                    driftwoodSnarer: 2,
                    shoreQueller: 2,
                    hardbarkSmith: 2,
                    mentor: 2,
                },
            },
        },
        // intelTowers: {},
        firstLog: {
            name: "First Log",
            desc: "Read the first log the Braver has written with its intel.",
            researchedMessage: "...",
            effectDesc: "...",
            cost: {
                intel: 1000,
            },
            required: {
                upgrades: ["taleHeeding"],
                seen: ["barrageBraver"],
            },
            // effect: {},
            // events: [],
        },
        secondLog: {
            name: "Second Log",
            desc: "Read the second log the Braver has recounted with its intel.",
            researchedMessage: "...",
            effectDesc: "...",
            cost: {
                intel: 2000,
            },
            required: {
                upgrades: ["firstLog"],
            },
            // effect: {},
            // events: [],
        },
        theCrisis: {
            name: "Disaster",
            desc: "We haven't heard from the shorefront in ages. We've sent them many relays but they haven't responded. What's going on???",
            researchedMessage: "The storm. It... it expanded. The shorefront is gone. We don't have enough space for the survivors we found, and we're already very cramped. What do we do now?",
            effectDesc: "The shorefront is no more. We don't have enough space for the survivors.",
            cost: {
                fish: 5e9,
                crystal: 3e9,
                seagrass: 4e9,
                driftwood: 1e10,
            },
            required: {
                upgrades: ["secondLog"],
            },
            // effect: {},
            // events: ["shoreSlamSurvivors"],
        },
        theSacrifice: {
            name: "Proposition",
            desc: "The caracaras have been watching us with strange looks on their faces. Now they're asking us to go into the tunnel so they can do something.",
            researchedMessage: "They... they collapsed their own homes. Their own homes in the beyond, to make more space for us. They... sacrificed their homes. For us.",
            effectDesc: "The caracaras have demolished their houses to expand the safehold's reach. We realised what the look on their faces was. Pity. And concern.",
            cost: {
                fish: 6e8,
            },
            required: {
                upgrades: ["theCrisis"],
            },
            // effect: {},
            // events: [],
        },
        seaSkyAlliance: {
            name: "Frenzy-Beyondwalker Alliance",
            desc: "We want to thank the caracaras for this act of such gravity. We just hope they'll accept...",
            researchedMessage: "They readily accepted the alliance. It turns out, they already thought we were allies.",
            effectDesc: "A formal act between the frenzy and the caracaras has been legislated. Everyone works seven times as faster now that we're prospering.",
            cost: {
                fish: 1e12,
                driftwood: 2e5, // useful material
                hardbark: 3e5, // even more useful material
                seagrass: 4e5, // they love seagrass
                crystal: 1e5, // crystals kinda fascinate them
            },
            required: { upgrades: ["theSacrifice"] },
            effect: {
                incomeMultiplier: {
                    shark: 7,
                    crab: 7,
                    mudskipper: 7,
                    caracara: 7,
                    scientist: 7,
                    stabilizer: 7,
                    mentor: 7,
                    retrievalDuo: 7,
                    connoisseur: 7,
                    nurse: 7,
                    brood: 7,
                    burrow: 7,
                    // seagrassPicker: 7,
                    driftwoodSnarer: 7,
                    shoreQueller: 7,
                    hardbarkSmith: 7,
                    seagrassFarm: 7,
                    exchangeStation: 7,
                },
            },
        },
        fullGatemaster: {
            name: "Second Ruined Structure Exploration",
            desc: "Organise a second expedition into the structure with the gate to see what we've missed in there.",
            researchedMessage: "The crabs found a lot of really old hardbark pieces in there, and the mudskippers got really excited. They say the pieces are from something ethereal. They didn't say what, though.",
            effectDesc: "We can now piece together the scattered parts of the Gatemaster. The mudskippers are pumped that an old tale of theirs is actually true.",
            cost: {
                science: 2e8,
                mudskipper: 20, // to take for their insight
                shark: 10, // can't go without em
                crab: 20, // to look for the overlooked
            },
            required: {
                upgrades: ["secondLog"],
            },
            // effect: {},
            // events: [],
        },
        /// ///// OPTIONAL POST-GATE UPGRADES ////////
        thirdLog: {
            name: "Third Log",
            desc: "Read the third log the Braver has reported with its intel.",
            researchedMessage: "...",
            effectDesc: "...",
            cost: {
                intel: 3000,
            },
            required: {
                upgrades: ["secondLog"],
            },
            // effect: {},
            // events: [],
        },
        fullStability: {
            name: "Full Stability",
            desc: "...",
            researchedMessage: "...",
            effectDesc: "...",
            cost: {
                stabilizer: 2e6,
                seagrass: 12e12,
                sand: 10e11,
                driftwood: 9e10,
            },
            required: {
                upgrades: ["thirdLog"],
            },
            // effect: {},
            // events: [],
        },
    },
};
