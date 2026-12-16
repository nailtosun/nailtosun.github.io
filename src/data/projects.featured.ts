import { LuUtilityPole, LuGauge, LuRocket } from "react-icons/lu";

export const projectsFeatured = {
  items: [
    {
      id: `direct`,
      title: `DIRECT: Dynamically Reconfigurable Power Converters for Net Zero Distribution Systems`,
      summary: `A full-power power multiplexer that injects power into the utility grid, with real-time control and network operation.`,
      details: `Dynamically Reconfigurable Power Converters for Enabling Net Zero Distribution Systems. Designing, building and testing a power multiplexer at full power ratings that injects power into the utility grid, and implementing the real-time control philosophy and network operational strategy.`,
      partner: {
        name: `Newcastle University`,
        url: null
      },
      years: `Aug 2025 - Present`,
      topic: `Energy Systems`,
      tools: [],
      links: [],
      publications: [
        `A Control Philosophy for Multiplexed Power Converters in Active Distribution Systems`
      ],
      previewImage: `/images/newcastle_university_logo.png`,
      previewFit: `contain`,
      icon: LuUtilityPole
    },
    {
      id: `csi-motor-drives`,
      title: `CSI Motor Drives for Ultra-High-Speed Electrical Machines`,
      summary: `GaN and bidirectional GaN current source inverters with sensorless control, including a world-record xxx krpm drive and the first BiGaN-based high-speed motor drive.`,
      details: `PhD research with Dyson on current source inverter (CSI) drive solutions for ultra-high-speed machines. Developed, implemented and experimentally tested a xxx krpm sensorless motor-drive algorithm, breaking the world record for the n√P metric. Built and tested two CSI prototypes with 100 krpm motors: one using GaN devices and one using first engineering samples of bidirectional GaN (BiGaN) devices, the world's first BiGaN-based high-speed motor-drive implementation. Work also covers board design, switching-loss evaluation, C2000 (TMS320F2837xD) software, high-speed machine loss analysis, novel CSI modulation, and CSI-VSI comparison.`,
      partner: {
        name: `Dyson`,
        url: `https://research.ncl.ac.uk/electric-propulsion/`
      },
      years: `Sep 2022 - Present`,
      topic: `Motor Drives`,
      tools: [
        `Altium`,
        `PLECS`,
        `SPICE`,
        `MATLAB/Simulink`,
        `C2000 MCUs`
      ],
      links: [],
      publications: [
        `A BiGaN CSI Drive with Modular Construction for a High-speed Motor`,
        `Utilizing Integrated GaN Half Bridges for an Integrated Single-Stage Current-Source Inverter Motor Drive`,
        `High-Performance Sensorless Control for High-Speed PMSM with Current Source Inverters`
      ],
      previewImage: `/images/high_speed_motor.jpg`,
      previewPosition: `72% 50%`,
      icon: LuGauge
    },
    {
      id: `electromagnetic-launchers`,
      title: `Design and Analysis of 10 MJ Electromagnetic Launchers`,
      summary: `Railgun and pulse power supply design (>2 MA, 6.5 kV, 8 MJ); the third prototype generation holds the world efficiency record.`,
      details: `Electromagnetic launcher (railgun) and pulse power supply design with >2 MA rail currents, 6.5 kV and 8 MJ, plus armature optimisation. Four prototype generations were built; the third holds the world efficiency record, with muzzle speeds above 2000 m/s. The work used coupled electromagnetic and thermal multiphysics finite element models, including velocity skin effect and lamination modelling.`,
      partner: {
        name: `ASELSAN Inc.`,
        url: `https://www.aselsan.com/en`
      },
      years: `Sep 2019 - Sep 2022`,
      topic: `Electromagnetic Systems`,
      tools: [
        `COMSOL Multiphysics`,
        `MATLAB`
      ],
      links: [
        {
          name: `Defence Turkey`,
          url: `https://www.defenceturkey.com/en/content/muzzle-energy-record-from-tufan-electromagnetic-railgun-system-3845`
        },
        {
          name: `Anadolu Agency`,
          url: `https://www.aa.com.tr/en/economy/turkish-defense-firms-gun-breaks-ultrasonic-records/1219753`
        },
        {
          name: `YouTube`,
          url: `https://www.youtube.com/watch?v=Ct7TuU8m9lY&ab_channel=arronlee33`
        }
      ],
      publications: [
        `Static Armature Shape Optimization for Electromagnetic Launchers Considering Specific Action`,
        `Scaling Laws for Electromagnetic Launchers Considering Pulse Power Supply Limitations`,
        `Eddy Brake Reaction at Bus Structures of Medium-Large Caliber Electromagnetic Launchers`,
        `Scaling Laws for Electromagnetic Launchers Considering an Existing Pulse Power Supply`,
        `Muzzle Voltage Experiments of the EMFY-3 Launcher`,
        `Sensitivity Analysis for the Inductance Gradient of EMFY-3 Electromagnetic Launcher`,
        `A Comparison of Velocity Skin Effect Modeling With 2-D Transient and 3-D Quasi-Transient Finite Element Methods`,
        `Muzzle Voltage Characteristics of Railguns`,
        `Electromagnetic Launcher Speed Control with a Multilevel Fast Triggering Time Algorithm (MFTTA)`,
        `Transient Modeling Techniques for the Analysis of Electromagnetic Launchers`,
        `A Hybrid Simulation Model for Electromagnetic Launchers Including the Transient Inductance and Electromotive Force`,
        `Optimization of a Convex Rail Design for Electromagnetic Launchers`
      ],
      previewImage: `/images/electromagnetic_launcher.jpg`,
      icon: LuRocket
    }
  ]
};