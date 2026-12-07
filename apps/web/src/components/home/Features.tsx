
// import Link from 'next/link';
// import Image from 'next/image';

// import {
//   ArrowUpRight,
//   CheckCircle2,
//   ClipboardCheck,
//   Headset,
//   MapPin,
//   PackageCheck,
//   ShieldCheck,
//   ShoppingBag,
//   Smartphone,
//   Truck,
// } from 'lucide-react';

// import { Button } from '@/components/ui/button';

// /* ================= DATA ================= */

// const PROCESS = [
//   {
//     number: '01',
//     title: 'Shop',
//     description: 'Shop from Amazon, SHEIN, eBay and other US stores.',
//     icon: ShoppingBag,
//   },
//   {
//     number: '02',
//     title: 'Book',
//     description: 'Choose your shipping method and book online.',
//     icon: ClipboardCheck,
//   },
//   {
//     number: '03',
//     title: 'Track',
//     description: 'Track your package from our warehouse to Jamaica.',
//     icon: MapPin,
//   },
//   {
//     number: '04',
//     title: 'Receive',
//     description: 'Get your package delivered to your home or office.',
//     icon: PackageCheck,
//   },
// ];

// const ABOUT_POINTS = [
//   'Air, sea and ground shipping options',
//   'Convenient package tracking',
//   'Delivery to your home or office',
// ];

// const FEATURES = [
//   {
//     title: 'Package Protection',
//     description: 'Insurance options for added peace of mind.',
//     icon: ShieldCheck,
//   },
//   {
//     title: 'Shipment Updates',
//     description: 'Stay informed throughout the delivery process.',
//     icon: MapPin,
//   },
//   {
//     title: 'Shopping Assistance',
//     description: 'Get help purchasing from US online stores.',
//     icon: ShoppingBag,
//   },
//   {
//     title: 'Customer Support',
//     description: 'Our team is here to help when you need us.',
//     icon: Headset,
//   },
//   {
//     title: 'Home Delivery',
//     description: 'Convenient delivery to your home or office.',
//     icon: Truck,
//   },
//   {
//     title: 'Digital Convenience',
//     description: 'Manage your shipments online with ease.',
//     icon: Smartphone,
//   },
// ];

// /* ================= SHARED STYLES ================= */

// const container =
//   'mx-auto w-full min-w-0 max-w-7xl px-4 sm:px-6 lg:px-10';

// const sectionSpacing =
//   'py-7 sm:py-12 lg:py-16';

// const cardStyle =
//   'group relative flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-3 transition-colors duration-300 hover:border-[#FF6A00]/50 sm:p-5 lg:rounded-2xl lg:p-6';

// const iconStyle =
//   'flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF1E8] text-[#FF6A00] transition-colors duration-300 group-hover:bg-[#FF6A00] group-hover:text-white sm:size-11 lg:size-12';

// const titleStyle =
//   'mt-2.5 break-words text-sm font-bold leading-snug text-[#0A1F44] sm:mt-4 sm:text-base lg:text-lg';

// const descriptionStyle =
//   'mt-1 break-words text-xs leading-[1.6] text-slate-600 sm:text-sm';

// /* ================= SECTION HEADER ================= */

// function SectionHeader({
//   label,
//   title,
//   highlight,
//   description,
// }: {
//   label: string;
//   title: string;
//   highlight: string;
//   description: string;
// }) {
//   return (
//     <div className="mx-auto w-full max-w-2xl text-center">

//       <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#FF6A00] sm:text-xs">
//         <span className="size-1.5 rounded-full bg-[#FF6A00]" />
//         {label}
//       </span>

//       <h2 className="mt-2 text-balance text-[22px] font-extrabold leading-tight tracking-tight text-[#0A1F44] sm:text-3xl lg:text-4xl">
//         {title}{' '}
//         <span className="text-[#FF6A00]">
//           {highlight}
//         </span>
//       </h2>

//       <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-slate-600 sm:mt-3 sm:text-sm lg:text-base">
//         {description}
//       </p>

//     </div>
//   );
// }

// /* ================= MAIN COMPONENT ================= */

// export function Features() {
//   return (
//     <>
//       {/* ================= SIMPLE PROCESS ================= */}

//       <section
//         className={`w-full min-w-0 bg-slate-50 ${sectionSpacing}`}
//       >
//         <div className={container}>

//           <SectionHeader
//             label="Simple Process"
//             title="From checkout to"
//             highlight="your doorstep."
//             description="Four simple steps to get your packages home."
//           />

//           <ol className="mt-5 grid min-w-0 grid-cols-2 auto-rows-fr gap-2.5 sm:mt-8 sm:gap-4 lg:grid-cols-4 lg:gap-6">

//             {PROCESS.map((item) => {
//               const Icon = item.icon;

//               return (
//                 <li
//                   key={item.number}
//                   className={cardStyle}
//                 >
//                   <div className="flex min-w-0 items-center justify-between gap-2">

//                     <div className={iconStyle}>
//                       <Icon
//                         className="size-[18px] sm:size-5 lg:size-6"
//                         strokeWidth={1.8}
//                         aria-hidden="true"
//                       />
//                     </div>

//                     <span className="shrink-0 text-xl font-extrabold leading-none text-slate-300 sm:text-2xl lg:text-3xl">
//                       {item.number}
//                     </span>

//                   </div>

//                   <h3 className={titleStyle}>
//                     {item.title}
//                   </h3>

//                   <p className={descriptionStyle}>
//                     {item.description}
//                   </p>

//                 </li>
//               );
//             })}

//           </ol>

//         </div>
//       </section>

//       {/* ================= ABOUT SORREIL ================= */}

//       <section
//         id="about"
//         className={`w-full min-w-0 bg-white ${sectionSpacing}`}
//       >
//         <div className={container}>

//           <div className="relative isolate w-full overflow-hidden rounded-xl bg-[#0A1F44] sm:rounded-2xl lg:flex lg:min-h-[400px] lg:items-center">

//             {/* Warehouse background */}

//             <Image
//               src="/warehouse.png"
//               alt="Sorreil logistics warehouse"
//               fill
//               sizes="(max-width: 640px) 100vw, (max-width: 1280px) 95vw, 1200px"
//               className="object-cover object-center"
//             />

//             {/* Dark overlay */}

//             <div
//               aria-hidden="true"
//               className="absolute inset-0 bg-gradient-to-b from-[#0A1F44]/95 via-[#0A1F44]/90 to-[#0A1F44]/80 lg:bg-gradient-to-r lg:from-[#0A1F44] lg:via-[#0A1F44]/85 lg:to-[#0A1F44]/20"
//             />

//             {/* About content */}

//             <div className="relative z-10 w-full min-w-0 p-5 sm:p-8 lg:max-w-2xl lg:p-12">

//               <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FF8A38] sm:text-xs">

//                 <span className="size-1.5 shrink-0 rounded-full bg-[#FF6A00]" />

//                 About Sorreil · USA to Jamaica

//               </span>

//               <h2 className="mt-2 text-balance text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl">
//                 Logistics that puts{' '}
//                 <span className="text-[#FF8A38]">
//                   you first.
//                 </span>
//               </h2>

//               <p className="mt-3 text-xs leading-relaxed text-white/80 sm:text-sm lg:text-base">
//                 From warehousing and transportation to
//                 final delivery, we make shipping from the
//                 USA to Jamaica easier. Our focus is simple:
//                 dependable service, clear updates and a
//                 smoother shipping experience.
//               </p>

//               {/* Compact benefits list */}

//               <ul className="mt-4 grid gap-2 sm:mt-5">

//                 {ABOUT_POINTS.map((point) => (
//                   <li
//                     key={point}
//                     className="flex min-w-0 items-center gap-2 text-xs font-medium leading-relaxed text-white sm:text-sm"
//                   >
//                     <CheckCircle2
//                       className="size-4 shrink-0 text-[#FF8A38]"
//                       aria-hidden="true"
//                     />

//                     <span className="min-w-0 break-words">
//                       {point}
//                     </span>
//                   </li>
//                 ))}

//               </ul>

//               <Button
//                 asChild
//                 className="mt-5 min-h-11 w-full rounded-lg bg-[#FF6A00] px-5 text-sm font-semibold text-[#0A1F44] shadow-none hover:bg-[#E85D00] sm:mt-6 sm:w-fit"
//               >
//                 <Link href="/contact">
//                   Talk to our team

//                   <ArrowUpRight
//                     className="ml-2 size-4 shrink-0"
//                     aria-hidden="true"
//                   />
//                 </Link>
//               </Button>

//             </div>
//           </div>
//         </div>
//       </section>

//       {/* ================= WHY CHOOSE US ================= */}

//       <section
//         className={`w-full min-w-0 bg-slate-50 ${sectionSpacing}`}
//       >
//         <div className={container}>

//           <SectionHeader
//             label="Why Choose Us"
//             title="Shipping with"
//             highlight="peace of mind."
//             description="The essentials for a better shipping experience."
//           />

//           <ul className="mt-5 grid min-w-0 grid-cols-2 auto-rows-fr gap-2.5 sm:mt-8 sm:grid-cols-3 sm:gap-4 lg:gap-6">

//             {FEATURES.map((feature) => {
//               const Icon = feature.icon;

//               return (
//                 <li
//                   key={feature.title}
//                   className={cardStyle}
//                 >

//                   <div className={iconStyle}>
//                     <Icon
//                       className="size-[18px] sm:size-5 lg:size-6"
//                       strokeWidth={1.8}
//                       aria-hidden="true"
//                     />
//                   </div>

//                   <h3 className={titleStyle}>
//                     {feature.title}
//                   </h3>

//                   <p className={descriptionStyle}>
//                     {feature.description}
//                   </p>

//                 </li>
//               );
//             })}

//           </ul>

//         </div>
//       </section>
//     </>
//   );
// }

// export default Features;
