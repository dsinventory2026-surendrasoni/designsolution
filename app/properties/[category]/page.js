import { notFound } from "next/navigation";
import PropertyCategoryClient from "@/components/PropertyCategoryClient";
import connectDB from "@/lib/mongodb";
import Property from "@/lib/models/Property";
import { propertiesData as fallbackProperties } from "@/data/propertiesData";

const categories = {
  residential: "Residential",
  commercial: "Commercial",
  "new-launches": "New Launches",
};

export const revalidate = 60;

export function generateStaticParams() {
  return Object.keys(categories).map((category) => ({ category }));
}

export async function generateMetadata({ params }) {
  const { category: categorySlug } = await params;
  const category = categories[categorySlug];

  if (!category) {
    return { title: "Properties | DS Group of Companies" };
  }

  return {
    title: `${category} Properties in Gurgaon`,
    description: `Explore ${category.toLowerCase()} property projects in Gurgaon and Gurugram with DS Group of Companies.`,
    alternates: {
      canonical: `https://www.dsgroupofcompanies.in/properties/${categorySlug}`,
    },
  };
}

function prepareProperty(property) {
  return {
    ...property,
    images: Array.isArray(property.images) && property.images.length
      ? property.images
      : ["/images/logo.png"],
  };
}

async function getProperties(category) {
  try {
    await connectDB();
    const properties = await Property.find({ category })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();
    if (properties.length > 0) {
      return JSON.parse(JSON.stringify(properties.map(prepareProperty)));
    }
  } catch (error) {
    console.error(`Error fetching ${category} projects; using static property data:`, error);
  }

  return fallbackProperties
    .filter((property) => property.category === category)
    .map(prepareProperty);
}

export default async function PropertyCategoryPage({ params }) {
  const { category: categorySlug } = await params;
  const category = categories[categorySlug];
  if (!category) notFound();

  const properties = await getProperties(category);
  return <PropertyCategoryClient category={category} properties={properties} />;
}
