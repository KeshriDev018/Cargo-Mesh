import { motion, useScroll, useTransform, useInView } from "framer-motion";
import Footer from "../../components/layout/Footer.tsx"
import { Link } from "react-router-dom";
import {
  Zap,
  Leaf,
  MapPin,
  RefreshCw,
  ArrowRight,
  Upload,
  Settings,
  Bell,
  CheckCircle,
  TrendingDown,
  Fuel,
  BarChart3,
  Brain,
  Users,
  Star,
  HelpCircle,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Navbar } from "@/components/layout/Navbar";
import { TruckAnimation } from "@/components/animations/TruckAnimation";

import { useSelector } from "react-redux";

export default function HomePage() {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const user = useSelector((store: any) => store.auth.user);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0 gradient-mesh" />

        <div className="container mx-auto px-4 py-16">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-7 text-center lg:text-left"
            >
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex mx-auto lg:mx-0 items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary"
              >
                <Zap className="h-4 w-4" />
                Smart Logistics Optimization Platform
              </motion.div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-display leading-tight">
                Smarter Logistics with{" "}
                <span className="bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
                  Optimization-Driven Truck Loading
                </span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0">
                Automatically match shipments to trucks, optimize loading, track
                trips in real time, and estimate CO₂ impact — all from one
                platform.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
                <Link to="/signup">
                  <Button
                    variant="hero"
                    size="xl"
                    className="group w-full sm:w-auto"
                  >
                    Get Started
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>

                <Button
                  variant="outline"
                  size="xl"
                  className="w-full sm:w-auto"
                >
                  Watch Demo
                </Button>
              </div>

              {/* Feature Stats (Realistic) */}
              <div className="flex flex-wrap justify-center lg:justify-start gap-6 pt-6">
                <Stat value="Smart" label="Load Optimization" />
                <Stat value="Live" label="Truck Tracking" />
                <Stat value="CO₂" label="Impact Estimation" />
              </div>
            </motion.div>

            {/* Right Visual */}
            <motion.div style={{ y }} className="relative">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="relative"
              >
                <div className="absolute inset-0 gradient-primary rounded-3xl blur-3xl opacity-20" />
                <div className="relative bg-card rounded-3xl p-6 md:p-8 shadow-2xl border">
                  <TruckAnimation className="w-full h-56 md:h-64" />
                </div>
              </motion.div>

              {/* Floating Info Cards (hidden on small screens) */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
                className="hidden md:flex absolute -left-10 top-20 bg-card rounded-xl p-4 shadow-lg border animate-float"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-success/10 p-2">
                    <Leaf className="h-5 w-5 text-success" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">CO₂ Impact</p>
                    <p className="text-base font-semibold">
                      Calculated Per Trip
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1 }}
                className="hidden md:flex absolute -right-10 bottom-20 bg-card rounded-xl p-4 shadow-lg border animate-float"
                style={{ animationDelay: "1s" }}
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Optimization</p>
                    <p className="text-base font-semibold">
                      Auto & Manual Modes
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Background animation */}
        <div className="absolute bottom-0 left-0 right-0 h-16 overflow-hidden opacity-10">
          <motion.div
            animate={{ x: ["100%", "-100%"] }}
            transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          >
            <TruckAnimation className="w-28 h-16" animate={false} />
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              Powerful Features for{" "}
              <span className="text-orange-500">Modern Logistics</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to streamline your supply chain and maximize
              efficiency
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon={Brain}
              title="Smart Optimization"
              description="AI algorithms find the perfect truck match for every shipment"
              delay={0}
            />
            <FeatureCard
              icon={Leaf}
              title="CO₂ Reduction"
              description="Track and minimize your environmental impact in real-time"
              delay={0.1}
            />
            <FeatureCard
              icon={MapPin}
              title="Real-Time Tracking"
              description="Monitor your shipments from pickup to delivery"
              delay={0.2}
            />
            <FeatureCard
              icon={RefreshCw}
              title="Warehouse–Dealer Sync"
              description="Seamless coordination between all parties"
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              How <span className="text-orange-500">CargoMesh</span> Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Four simple steps to optimize your logistics
            </p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-8">
            <StepCard
              number={1}
              icon={Upload}
              title="Upload Shipment Details"
              description="Specify cargo dimensions, weight, pickup/delivery locations, and special requirements for accurate matching"
              delay={0}
            />
            <StepCard
              number={2}
              icon={Settings}
              title="AI Optimization Engine"
              description="Our advanced algorithms analyze truck availability, capacity, routes, and environmental impact to find optimal matches"
              delay={0.15}
            />
            <StepCard
              number={3}
              icon={Bell}
              title="Instant Notifications"
              description="Available truck dealers receive real-time alerts with shipment details and can accept or decline within minutes"
              delay={0.3}
            />
            <StepCard
              number={4}
              icon={CheckCircle}
              title="Live Tracking & Analytics"
              description="Monitor shipments in real-time with GPS tracking, ETA updates, and comprehensive analytics on performance"
              delay={0.45}
            />
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section
        id="impact"
        className="py-24 bg-gradient-to-br from-primary/5 via-background to-accent/5"
      >
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              Real <span className="text-orange-500">Impact</span> in Numbers
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              See how CargoMesh is transforming logistics with measurable
              results
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <ImpactCard
              icon={Leaf}
              value="2.4M"
              suffix=" tons"
              label="CO₂ Saved Annually"
              description="Reduced carbon emissions through optimized routes"
              delay={0}
            />
            <ImpactCard
              icon={TrendingDown}
              value="45"
              suffix=" %"
              label="Cost Reduction"
              description="Average savings on transportation costs"
              delay={0.1}
            />
            <ImpactCard
              icon={BarChart3}
              value="94"
              suffix=" %"
              label="Truck Utilization"
              description="Maximized capacity usage across all shipments"
              delay={0.2}
            />
            <ImpactCard
              icon={Users}
              value="500"
              suffix="+"
              label="Happy Customers"
              description="Logistics companies using our platform"
              delay={0.3}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="mt-16 text-center"
          >
            <p className="text-muted-foreground">
              *Based on aggregated data from our platform users over the past
              year
            </p>
          </motion.div>
        </div>
      </section>

      {/* Why CargoMesh Section */}
      <section id="why-cargomesh" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 gradient-dark" />
        <div className="absolute inset-0 gradient-mesh opacity-30" />

        <div className="container mx-auto px-4 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <h2 className="text-3xl md:text-4xl font-bold font-display text-primary-foreground">
                Why Choose <span className="text-accent">CargoMesh</span>?
              </h2>
              <p className="text-lg text-primary-foreground/80">
                Join thousands of logistics companies who have transformed their
                operations with our platform.
              </p>

              <div className="space-y-6">
                <BenefitItem
                  icon={TrendingDown}
                  title="Reduces Empty Runs"
                  description="Maximize truck utilization and minimize wasted trips"
                />
                <BenefitItem
                  icon={Fuel}
                  title="Saves Fuel"
                  description="Optimized routes mean less fuel consumption"
                />
                <BenefitItem
                  icon={BarChart3}
                  title="Better Utilization"
                  description="Fill every truck to optimal capacity"
                />
                <BenefitItem
                  icon={Brain}
                  title="Smart Analytics"
                  description="Data-driven insights for continuous improvement"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="bg-card/10 backdrop-blur-xl rounded-3xl p-8 border border-primary-foreground/10">
                <TruckAnimation className="w-full h-64" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center space-y-8"
          >
            <h2 className="text-3xl md:text-4xl font-bold font-display">
              Ready to Optimize Your Logistics?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join CargoMesh today and start saving on every shipment
            </p>
            {!user && (
              <Link to="/signup">
                <Button variant="hero" size="xl" className="group">
                  Start Free Trial
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            )}
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="text-2xl font-bold font-display text-primary">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
  delay,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      whileHover={{ y: -8 }}
      className="group bg-card rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all border"
    >
      <motion.div
        whileHover={{ rotate: 10, scale: 1.1 }}
        className="rounded-xl gradient-primary p-3 w-fit mb-4 group-hover:shadow-glow transition-shadow"
      >
        <Icon className="h-6 w-6 text-primary-foreground" />
      </motion.div>
      <h3 className="text-lg font-semibold font-display mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </motion.div>
  );
}

function StepCard({
  number,
  icon: Icon,
  title,
  description,
  delay,
}: {
  number: number;
  icon: React.ElementType;
  title: string;
  description: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      className="relative text-center"
    >
      <div className="relative inline-block mb-6">
        <motion.div
          whileHover={{ scale: 1.1 }}
          className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center shadow-lg"
        >
          <Icon className="h-8 w-8 text-primary-foreground" />
        </motion.div>
        <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-accent flex items-center justify-center text-sm font-bold text-accent-foreground">
          {number}
        </div>
      </div>
      <h3 className="text-lg font-semibold font-display mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </motion.div>
  );
}

function BenefitItem({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <motion.div whileHover={{ x: 8 }} className="flex items-start gap-4">
      <div className="rounded-lg bg-primary/20 p-2 shrink-0">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <h4 className="font-semibold text-primary-foreground">{title}</h4>
        <p className="text-sm text-primary-foreground/70">{description}</p>
      </div>
    </motion.div>
  );
}

function ImpactCard({
  icon: Icon,
  value,
  suffix,
  label,
  description,
  delay,
}: {
  icon: React.ElementType;
  value: string;
  suffix: string;
  label: string;
  description: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay }}
      className="text-center"
    >
      <div className="rounded-xl gradient-primary p-4 w-fit mx-auto mb-4">
        <Icon className="h-8 w-8 text-primary-foreground" />
      </div>
      <div className="text-3xl font-bold font-display mb-2">
        {value}
        <span className="text-lg text-muted-foreground">{suffix}</span>
      </div>
      <h3 className="text-lg font-semibold font-display mb-2">{label}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </motion.div>
  );
}
