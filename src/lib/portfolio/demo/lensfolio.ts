import { content, faq, img, link, profile, project, quote, service, skills, step } from "./helpers"

const t = "lensfolio"

export const lensfolioDemo = content({
  profile: profile({
    name: "Noa Lindqvist",
    headline: "Photographer — landscapes, weddings & portraits",
    intro: "Quiet, natural photographs of people and places, made with patience and very little fuss.",
    bio: "I photograph landscapes for publications and tourism boards, and a small number of weddings and portrait sessions each year.\n\nMy approach is simple: natural light, real moments and enough time to let people relax. I edit every image myself, by hand.\n\nI'm based in Stockholm and travel often.",
    location: "Stockholm · travels worldwide",
    email: "noa@example.com",
    availability: "available",
    availabilityNote: "2026 wedding dates open",
    photo: img(t, "portrait", "Photographer holding a camera above a city", "3/2"),
    heroMedia: img(t, "lake", "Mountains reflected in a still lake under a pale sky", "3/2"),
    socials: [link("Instagram", "https://www.instagram.com"), link("Behance", "https://www.behance.net")],
    primaryCta: "Enquire about a date",
    secondaryCta: "View galleries",
  }),
  stats: [],
  skills: skills({ Specialties: ["Landscape", "Weddings", "Portraits", "Product", "Editorial"], Equipment: ["Medium format", "Full-frame mirrorless", "Drone (licensed)"] }),
  services: [
    service("Weddings", "Full-day coverage with a calm, documentary approach.", ["Up to 10 hours", "Online gallery", "400+ edited images"], "From $2,900", "Gallery in 4 weeks"),
    service("Portrait sessions", "Relaxed portraits for people, families and professionals.", ["1–2 hour session", "30 edited images"], "From $380", "Gallery in 1 week"),
    service("Commercial & product", "Images for brands, products and publications.", ["Pre-shoot planning", "Licensed images", "Retouching"], "Quoted per project", ""),
  ],
  projects: [
    project({
      title: "Northern Light",
      category: "Landscape",
      year: "2025",
      summary: "A year of early mornings in the Scandinavian mountains.",
      cover: img(t, "lake", "Mountains reflected in a still lake", "3/2"),
      gallery: [
        img(t, "mountain-path", "Stone path leading through heather towards snowy peaks", "16/9"),
        img(t, "clouds", "Sea of clouds at sunrise", "3/2"),
        img(t, "night-sky", "Night sky full of stars over dark hills", "3/2"),
      ],
      tags: ["Landscape"],
    }),
    project({
      title: "Vows",
      category: "Weddings",
      year: "2025",
      summary: "Selected moments from the 2025 wedding season.",
      cover: img(t, "couple-sunset", "Couple sitting by a lake at sunset", "3/2"),
      gallery: [img(t, "wedding-hands", "Bride and groom holding hands", "3/2"), img(t, "lace", "Detail of a lace wedding dress", "3/2")],
      tags: ["Weddings"],
    }),
    project({
      title: "Faces",
      category: "Portraits",
      year: "2024",
      summary: "Portrait sessions in natural light.",
      cover: img(t, "bw-portrait", "Black and white portrait of a man in a dark suit", "4/5"),
      tags: ["Portraits"],
    }),
    project({
      title: "Objects",
      category: "Product",
      year: "2024",
      summary: "Clean, honest product photography for small brands.",
      cover: img(t, "product-camera", "Black camera on a white background", "3/2"),
      tags: ["Product"],
    }),
    project({
      title: "Light Studies",
      category: "Editorial",
      year: "2023",
      summary: "An editorial series exploring shadow and fabric.",
      cover: img(t, "fashion", "Model in a black and white outfit in a bright studio", "3/2"),
      tags: ["Editorial", "Fashion"],
    }),
  ],
  experience: [],
  process: [
    step("Enquire", "Tell me about the day, the people or the product."),
    step("Plan", "We plan timings, locations and the shots that matter most."),
    step("Shoot", "Calm, unobtrusive photography in natural light."),
    step("Deliver", "A hand-edited online gallery, ready to download and share."),
  ],
  testimonials: [
    quote("We barely noticed Noa all day, and then the photos made us cry.", "Wedding client", "Stockholm"),
    quote("Exactly the quiet, natural look our brand needed.", "Founder", "Homeware brand"),
  ],
  faqs: [
    faq("Do you travel for weddings?", "Yes, anywhere. Travel costs are quoted separately and kept transparent."),
    faq("Can I order prints?", "Yes, through the online gallery, printed on archival paper."),
  ],
})
