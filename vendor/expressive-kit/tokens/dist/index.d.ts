declare const ExpressiveSpacing: {
    readonly none: 0;
    readonly micro: 2;
    readonly extraSmall: 4;
    readonly small: 8;
    readonly medium: 12;
    readonly default: 16;
    readonly large: 20;
    readonly extraLarge: 24;
    readonly section: 32;
    readonly huge: 48;
    readonly segmentedGap: 2;
    readonly minTouchTarget: 48;
};
type ExpressiveSpacingKey = keyof typeof ExpressiveSpacing;
declare const ExpressiveRadii: {
    readonly none: 0;
    readonly extraSmall: 4;
    readonly small: 8;
    readonly medium: 12;
    readonly large: 16;
    readonly largeIncreased: 20;
    readonly extraLarge: 28;
    readonly extraLargeIncreased: 32;
    readonly extraExtraLarge: 48;
    readonly full: 9999;
};
type ExpressiveRadiusKey = keyof typeof ExpressiveRadii;
declare const ExpressiveSemanticRadii: {
    readonly pill: 9999;
    readonly card: 20;
    readonly heroCard: 28;
    readonly sheet: 28;
    readonly dialog: 28;
    readonly dock: 28;
};
declare const ExpressiveElevation: {
    readonly level0: 0;
    readonly level1: 1;
    readonly level2: 3;
    readonly level3: 6;
    readonly level4: 8;
    readonly level5: 12;
};
type ExpressiveElevationKey = keyof typeof ExpressiveElevation;
declare const ExpressiveOpacity: {
    readonly hover: 0.08;
    readonly focus: 0.12;
    readonly pressed: 0.14;
    readonly dragged: 0.16;
    readonly disabledContainer: 0.12;
    readonly disabledContent: 0.38;
    readonly scrim: 0.42;
    readonly skeletonMin: 0.45;
    readonly skeletonMax: 0.9;
    readonly skeletonCalm: 0.65;
    readonly oledBorder: 0.5;
};
type ExpressiveOpacityKey = keyof typeof ExpressiveOpacity;
declare const ExpressiveBreakpoints: {
    readonly compactMax: 599;
    readonly mediumMin: 600;
    readonly expandedMin: 840;
    readonly largeMin: 1200;
    readonly readableMax: 840;
};
type ExpressiveBreakpointKey = keyof typeof ExpressiveBreakpoints;
declare const ExpressiveFontFamilies: {
    readonly brand: "\"Plus Jakarta Sans\", \"Google Sans Flex\", \"Inter\", system-ui, -apple-system, sans-serif";
    readonly plain: "\"Plus Jakarta Sans\", \"Inter\", system-ui, -apple-system, sans-serif";
    readonly mono: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, Menlo, monospace";
};
declare const ExpressiveTypographyScale: {
    readonly displayLarge: {
        readonly size: "3.5625rem";
        readonly lineHeight: "4rem";
        readonly weight: 400;
        readonly emphasizedWeight: 600;
        readonly tracking: "-0.0156em";
    };
    readonly displayMedium: {
        readonly size: "2.8125rem";
        readonly lineHeight: "3.25rem";
        readonly weight: 400;
        readonly emphasizedWeight: 600;
        readonly tracking: "0em";
    };
    readonly displaySmall: {
        readonly size: "2.25rem";
        readonly lineHeight: "2.75rem";
        readonly weight: 400;
        readonly emphasizedWeight: 600;
        readonly tracking: "0em";
    };
    readonly headlineLarge: {
        readonly size: "2rem";
        readonly lineHeight: "2.5rem";
        readonly weight: 400;
        readonly emphasizedWeight: 600;
        readonly tracking: "0em";
    };
    readonly headlineMedium: {
        readonly size: "1.75rem";
        readonly lineHeight: "2.25rem";
        readonly weight: 400;
        readonly emphasizedWeight: 600;
        readonly tracking: "0em";
    };
    readonly headlineSmall: {
        readonly size: "1.5rem";
        readonly lineHeight: "2rem";
        readonly weight: 400;
        readonly emphasizedWeight: 600;
        readonly tracking: "0em";
    };
    readonly titleLarge: {
        readonly size: "1.375rem";
        readonly lineHeight: "1.75rem";
        readonly weight: 500;
        readonly emphasizedWeight: 700;
        readonly tracking: "0em";
    };
    readonly titleMedium: {
        readonly size: "1rem";
        readonly lineHeight: "1.5rem";
        readonly weight: 500;
        readonly emphasizedWeight: 700;
        readonly tracking: "0.0094em";
    };
    readonly titleSmall: {
        readonly size: "0.875rem";
        readonly lineHeight: "1.25rem";
        readonly weight: 500;
        readonly emphasizedWeight: 700;
        readonly tracking: "0.0071em";
    };
    readonly bodyLarge: {
        readonly size: "1rem";
        readonly lineHeight: "1.5rem";
        readonly weight: 400;
        readonly emphasizedWeight: 500;
        readonly tracking: "0.0312em";
    };
    readonly bodyMedium: {
        readonly size: "0.875rem";
        readonly lineHeight: "1.25rem";
        readonly weight: 400;
        readonly emphasizedWeight: 500;
        readonly tracking: "0.0178em";
    };
    readonly bodySmall: {
        readonly size: "0.75rem";
        readonly lineHeight: "1rem";
        readonly weight: 400;
        readonly emphasizedWeight: 500;
        readonly tracking: "0.0333em";
    };
    readonly labelLarge: {
        readonly size: "0.875rem";
        readonly lineHeight: "1.25rem";
        readonly weight: 500;
        readonly emphasizedWeight: 700;
        readonly tracking: "0.0071em";
    };
    readonly labelMedium: {
        readonly size: "0.75rem";
        readonly lineHeight: "1rem";
        readonly weight: 500;
        readonly emphasizedWeight: 700;
        readonly tracking: "0.0417em";
    };
    readonly labelSmall: {
        readonly size: "0.6875rem";
        readonly lineHeight: "1rem";
        readonly weight: 500;
        readonly emphasizedWeight: 700;
        readonly tracking: "0.0455em";
    };
};
type ExpressiveTypographyRole = keyof typeof ExpressiveTypographyScale;
interface SpringToken {
    readonly stiffness: number;
    readonly dampingRatio: number;
    readonly mass: number;
    readonly durationMs: number;
    readonly linear: string;
}
declare const ExpressiveMotionTokens: {
    readonly expressive: {
        readonly fastSpatial: {
            readonly stiffness: 800;
            readonly dampingRatio: 0.6;
            readonly mass: 1;
            readonly durationMs: 350;
            readonly linear: "linear(0, 0.0421, 0.1471, 0.2872, 0.4404, 0.5905, 0.7265, 0.842, 0.9342, 1.0031, 1.0503, 1.0789, 1.0924, 1.0944, 1.0882, 1.077, 1.0632, 1.0486, 1.0347, 1.0223, 1.0121, 1.004, 0.9981, 0.9942, 0.992, 0.9911, 0.9912, 0.9919, 0.9931, 0.9944, 0.9958, 0.9971, 1)";
        };
        readonly defaultSpatial: {
            readonly stiffness: 380;
            readonly dampingRatio: 0.8;
            readonly mass: 1;
            readonly durationMs: 415;
            readonly linear: "linear(0, 0.0279, 0.0974, 0.1909, 0.2956, 0.4023, 0.5048, 0.5991, 0.6829, 0.7555, 0.8167, 0.8671, 0.9077, 0.9396, 0.9641, 0.9823, 0.9953, 1.0043, 1.0101, 1.0134, 1.0149, 1.0151, 1.0145, 1.0133, 1.0118, 1.0102, 1.0086, 1.0071, 1.0057, 1.0045, 1.0034, 1.0025, 1)";
        };
        readonly slowSpatial: {
            readonly stiffness: 200;
            readonly dampingRatio: 0.8;
            readonly mass: 1;
            readonly durationMs: 570;
            readonly linear: "linear(0, 0.0277, 0.0968, 0.1898, 0.2941, 0.4005, 0.5027, 0.5968, 0.6807, 0.7533, 0.8147, 0.8653, 0.9062, 0.9383, 0.963, 0.9814, 0.9947, 1.0039, 1.0098, 1.0132, 1.0148, 1.0151, 1.0146, 1.0134, 1.012, 1.0104, 1.0088, 1.0072, 1.0058, 1.0046, 1.0035, 1.0026, 1)";
        };
        readonly fastEffects: {
            readonly stiffness: 3800;
            readonly dampingRatio: 1;
            readonly mass: 1;
            readonly durationMs: 140;
            readonly linear: "linear(0, 0.0304, 0.1024, 0.1945, 0.2932, 0.3902, 0.4809, 0.5628, 0.635, 0.6974, 0.7508, 0.7958, 0.8335, 0.8647, 0.8905, 0.9117, 0.929, 0.943, 0.9544, 0.9636, 0.9709, 0.9769, 0.9816, 0.9854, 0.9885, 0.9909, 0.9928, 0.9943, 0.9955, 0.9965, 0.9972, 0.9978, 1)";
        };
        readonly defaultEffects: {
            readonly stiffness: 1600;
            readonly dampingRatio: 1;
            readonly mass: 1;
            readonly durationMs: 215;
            readonly linear: "linear(0, 0.0303, 0.1018, 0.1935, 0.2918, 0.3886, 0.4791, 0.5609, 0.6331, 0.6956, 0.7491, 0.7942, 0.832, 0.8634, 0.8894, 0.9107, 0.9281, 0.9422, 0.9537, 0.963, 0.9705, 0.9765, 0.9813, 0.9852, 0.9882, 0.9907, 0.9926, 0.9942, 0.9954, 0.9964, 0.9971, 0.9978, 1)";
        };
        readonly slowEffects: {
            readonly stiffness: 800;
            readonly dampingRatio: 1;
            readonly mass: 1;
            readonly durationMs: 300;
            readonly linear: "linear(0, 0.0295, 0.0995, 0.1896, 0.2865, 0.3823, 0.4722, 0.5537, 0.6258, 0.6886, 0.7424, 0.7881, 0.8264, 0.8584, 0.8849, 0.9068, 0.9247, 0.9393, 0.9512, 0.9608, 0.9686, 0.9749, 0.98, 0.9841, 0.9873, 0.9899, 0.992, 0.9937, 0.995, 0.996, 0.9969, 0.9975, 1)";
        };
    };
    readonly standard: {
        readonly fastSpatial: {
            readonly stiffness: 1400;
            readonly dampingRatio: 0.9;
            readonly mass: 1;
            readonly durationMs: 160;
            readonly linear: "linear(0, 0.0156, 0.056, 0.1128, 0.1796, 0.2516, 0.3252, 0.3978, 0.4675, 0.533, 0.5936, 0.6489, 0.6988, 0.7434, 0.7828, 0.8174, 0.8475, 0.8736, 0.8959, 0.9149, 0.931, 0.9446, 0.9559, 0.9653, 0.973, 0.9793, 0.9845, 0.9886, 0.9919, 0.9944, 0.9965, 0.998, 1)";
        };
        readonly defaultSpatial: {
            readonly stiffness: 700;
            readonly dampingRatio: 0.9;
            readonly mass: 1;
            readonly durationMs: 220;
            readonly linear: "linear(0, 0.0148, 0.0533, 0.1076, 0.1718, 0.2415, 0.313, 0.3839, 0.4523, 0.5171, 0.5773, 0.6326, 0.6828, 0.728, 0.7681, 0.8036, 0.8347, 0.8618, 0.8852, 0.9053, 0.9224, 0.937, 0.9492, 0.9595, 0.968, 0.9751, 0.9809, 0.9856, 0.9894, 0.9924, 0.9948, 0.9967, 1)";
        };
        readonly slowSpatial: {
            readonly stiffness: 300;
            readonly dampingRatio: 0.9;
            readonly mass: 1;
            readonly durationMs: 335;
            readonly linear: "linear(0, 0.0147, 0.053, 0.107, 0.171, 0.2404, 0.3117, 0.3824, 0.4506, 0.5153, 0.5755, 0.6308, 0.681, 0.7262, 0.7665, 0.802, 0.8332, 0.8604, 0.8839, 0.9042, 0.9214, 0.9361, 0.9484, 0.9588, 0.9674, 0.9746, 0.9804, 0.9852, 0.9891, 0.9922, 0.9946, 0.9965, 1)";
        };
        readonly fastEffects: {
            readonly stiffness: 3800;
            readonly dampingRatio: 1;
            readonly mass: 1;
            readonly durationMs: 140;
            readonly linear: "linear(0, 0.0304, 0.1024, 0.1945, 0.2932, 0.3902, 0.4809, 0.5628, 0.635, 0.6974, 0.7508, 0.7958, 0.8335, 0.8647, 0.8905, 0.9117, 0.929, 0.943, 0.9544, 0.9636, 0.9709, 0.9769, 0.9816, 0.9854, 0.9885, 0.9909, 0.9928, 0.9943, 0.9955, 0.9965, 0.9972, 0.9978, 1)";
        };
        readonly defaultEffects: {
            readonly stiffness: 1600;
            readonly dampingRatio: 1;
            readonly mass: 1;
            readonly durationMs: 215;
            readonly linear: "linear(0, 0.0303, 0.1018, 0.1935, 0.2918, 0.3886, 0.4791, 0.5609, 0.6331, 0.6956, 0.7491, 0.7942, 0.832, 0.8634, 0.8894, 0.9107, 0.9281, 0.9422, 0.9537, 0.963, 0.9705, 0.9765, 0.9813, 0.9852, 0.9882, 0.9907, 0.9926, 0.9942, 0.9954, 0.9964, 0.9971, 0.9978, 1)";
        };
        readonly slowEffects: {
            readonly stiffness: 800;
            readonly dampingRatio: 1;
            readonly mass: 1;
            readonly durationMs: 300;
            readonly linear: "linear(0, 0.0295, 0.0995, 0.1896, 0.2865, 0.3823, 0.4722, 0.5537, 0.6258, 0.6886, 0.7424, 0.7881, 0.8264, 0.8584, 0.8849, 0.9068, 0.9247, 0.9393, 0.9512, 0.9608, 0.9686, 0.9749, 0.98, 0.9841, 0.9873, 0.9899, 0.992, 0.9937, 0.995, 0.996, 0.9969, 0.9975, 1)";
        };
    };
};
type MotionSchemeName = keyof typeof ExpressiveMotionTokens;
type MotionTokenName = keyof typeof ExpressiveMotionTokens.expressive;

export { type ExpressiveBreakpointKey, ExpressiveBreakpoints, ExpressiveElevation, type ExpressiveElevationKey, ExpressiveFontFamilies, ExpressiveMotionTokens, ExpressiveOpacity, type ExpressiveOpacityKey, ExpressiveRadii, type ExpressiveRadiusKey, ExpressiveSemanticRadii, ExpressiveSpacing, type ExpressiveSpacingKey, type ExpressiveTypographyRole, ExpressiveTypographyScale, type MotionSchemeName, type MotionTokenName, type SpringToken };
