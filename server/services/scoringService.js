// CEO Insight Engine - Scoring & Valuation Service

class ScoringService {
  
  // Industry Revenue Multiples (Indian Market)
  static industryMultiples = {
    'AI/ML': { min: 5, avg: 8, max: 15 },
    'SaaS': { min: 4, avg: 7, max: 12 },
    'FinTech': { min: 3, avg: 6, max: 10 },
    'HealthTech': { min: 3, avg: 5, max: 10 },
    'Marketplace': { min: 2, avg: 4, max: 8 },
    'E-commerce': { min: 1.5, avg: 3, max: 5 },
    'FMCG': { min: 1.5, avg: 2.5, max: 4 },
    'Hardware': { min: 1.5, avg: 2.5, max: 4 },
    'Mobile App': { min: 3, avg: 5, max: 10 },
    'Consulting': { min: 1.5, avg: 3, max: 5 },
    'Other': { min: 2, avg: 4, max: 8 }
  };

  // Stage-Based Valuation Caps (INR)
  static stageValuations = {
    'Idea': { base: 5000000, max: 10000000 },      // ₹50L - ₹1Cr
    'MVP': { base: 15000000, max: 30000000 },      // ₹1.5Cr - ₹3Cr
    'Beta': { base: 30000000, max: 50000000 },     // ₹3Cr - ₹5Cr
    'Launched': { base: 50000000, max: 150000000 }, // ₹5Cr - ₹15Cr
    'Growing': { base: 100000000, max: 500000000 }, // ₹10Cr - ₹50Cr
    'Established': { base: 250000000, max: 2000000000 } // ₹25Cr - ₹200Cr
  };

  /**
   * Calculate Team Score (1-5)
   */
  static calculateTeamScore(questionnaire) {
    let score = 1;
    const { teamSize, founderBackground } = questionnaire;

    // Team size scoring
    if (teamSize >= 10) score += 1.5;
    else if (teamSize >= 5) score += 1;
    else if (teamSize >= 2) score += 0.5;

    // Founder background diversity
    const backgrounds = founderBackground || [];
    if (backgrounds.includes('Technical') && backgrounds.includes('Business')) score += 1;
    if (backgrounds.includes('Previous Startup')) score += 0.5;
    if (backgrounds.includes('Industry Expert')) score += 0.5;
    if (backgrounds.length >= 3) score += 0.5;

    return Math.min(5, Math.max(1, Math.round(score * 10) / 10));
  }

  /**
   * Calculate Product Score (1-5)
   */
  static calculateProductScore(questionnaire) {
    let score = 1;
    const { productStage, description, competitiveDifferentiation } = questionnaire;

    // Stage-based scoring
    const stageScores = {
      'Idea': 1,
      'MVP': 2,
      'Beta': 2.5,
      'Launched': 3.5,
      'Growing': 4,
      'Established': 5
    };
    score = stageScores[productStage] || 1;

    // Description quality (length as proxy)
    if (description && description.length > 200) score += 0.5;
    
    // Differentiation clarity
    if (competitiveDifferentiation && competitiveDifferentiation.length > 100) score += 0.5;

    return Math.min(5, Math.max(1, Math.round(score * 10) / 10));
  }

  /**
   * Calculate Market Score (1-5)
   */
  static calculateMarketScore(questionnaire) {
    let score = 1;
    const { targetCustomerDescription, customerInterviews, marketingType } = questionnaire;

    // Customer interviews scoring
    const interviewScores = {
      '0': 0,
      '1-5': 0.5,
      '6-20': 1,
      '21-50': 1.5,
      '50+': 2
    };
    score += interviewScores[customerInterviews] || 0;

    // Target customer clarity
    if (targetCustomerDescription && targetCustomerDescription.length > 100) score += 1;

    // Marketing type (B2B typically more validated)
    if (marketingType === 'B2B') score += 0.5;
    if (marketingType === 'B2G') score += 0.5;

    // Base market presence
    score += 1;

    return Math.min(5, Math.max(1, Math.round(score * 10) / 10));
  }

  /**
   * Calculate Sales Score - Revenue Path (1-5)
   */
  static calculateSalesScoreRevenue(questionnaire) {
    let score = 1;
    const { currentRevenue, previousPeriodRevenue, totalCustomerCount, averageRevenuePerCustomer } = questionnaire;

    // Revenue growth
    if (previousPeriodRevenue > 0 && currentRevenue > previousPeriodRevenue) {
      const growthRate = ((currentRevenue - previousPeriodRevenue) / previousPeriodRevenue) * 100;
      if (growthRate > 100) score += 2;
      else if (growthRate > 50) score += 1.5;
      else if (growthRate > 20) score += 1;
      else if (growthRate > 0) score += 0.5;
    }

    // Customer count
    if (totalCustomerCount >= 100) score += 1.5;
    else if (totalCustomerCount >= 50) score += 1;
    else if (totalCustomerCount >= 10) score += 0.5;

    // ARPC indicator
    if (averageRevenuePerCustomer >= 10000) score += 0.5;

    return Math.min(5, Math.max(1, Math.round(score * 10) / 10));
  }

  /**
   * Calculate Sales Score - Pre-Revenue Path (1-5)
   */
  static calculateSalesScorePreRevenue(questionnaire) {
    let score = 1;
    const { expectedFirstCustomerTimeline, pilotCustomers, plannedPricing } = questionnaire;

    // Timeline scoring
    const timelineScores = {
      'Already have some': 2,
      '<1 month': 1.5,
      '1-3 months': 1,
      '3-6 months': 0.5,
      '6+ months': 0,
      'Uncertain': 0
    };
    score += timelineScores[expectedFirstCustomerTimeline] || 0;

    // Pilot customers
    if (pilotCustomers >= 50) score += 1.5;
    else if (pilotCustomers >= 20) score += 1;
    else if (pilotCustomers >= 5) score += 0.5;

    // Pricing confidence
    if (plannedPricing > 0) score += 0.5;

    return Math.min(5, Math.max(1, Math.round(score * 10) / 10));
  }

  /**
   * Calculate Financing Score (1-5)
   */
  static calculateFinancingScore(questionnaire) {
    let score = 1;
    const { totalInvestment, fundingNeeded, monthlyBurnRate, currentRevenue, hasPayingCustomers } = questionnaire;

    // Investment received
    if (totalInvestment >= 50000000) score += 2; // ₹5Cr+
    else if (totalInvestment >= 10000000) score += 1.5; // ₹1Cr+
    else if (totalInvestment >= 2500000) score += 1; // ₹25L+
    else if (totalInvestment > 0) score += 0.5;

    // Revenue vs burn (runway indicator)
    if (hasPayingCustomers && currentRevenue > 0) {
      if (monthlyBurnRate > 0 && currentRevenue >= monthlyBurnRate) score += 1.5;
      else if (currentRevenue > 0) score += 0.5;
    }

    // Funding ask reasonability
    const fundingScores = {
      '<₹10L': 0.5,
      '₹10-25L': 0.5,
      '₹25-50L': 0.5,
      '₹50L-₹1Cr': 0.5,
      '₹1-5Cr': 0.5,
      '>₹5Cr': 0.5
    };
    score += fundingScores[fundingNeeded] || 0;

    return Math.min(5, Math.max(1, Math.round(score * 10) / 10));
  }

  /**
   * Calculate Competitive Score (1-5)
   */
  static calculateCompetitiveScore(questionnaire) {
    let score = 2; // Base score
    const { mainCompetitors, competitiveDifferentiation, primaryBusinessRisks } = questionnaire;

    // Competitor awareness
    if (mainCompetitors && mainCompetitors.toLowerCase() !== 'none') {
      score += 0.5; // Knows competitors
    }

    // Clear differentiation
    if (competitiveDifferentiation && competitiveDifferentiation.length > 100) {
      score += 1;
    }

    // Risk awareness (competition risk acknowledged)
    const risks = primaryBusinessRisks || [];
    if (risks.includes('Competition')) {
      score += 0.5; // Aware of competitive risk
    }

    // Multiple strategies for defense
    if (risks.length >= 3) {
      score += 0.5; // Comprehensive risk awareness
    }

    return Math.min(5, Math.max(1, Math.round(score * 10) / 10));
  }

  /**
   * Calculate all scores
   */
  static calculateAllScores(questionnaire) {
    const teamScore = this.calculateTeamScore(questionnaire);
    const productScore = this.calculateProductScore(questionnaire);
    const marketScore = this.calculateMarketScore(questionnaire);
    
    const salesScore = questionnaire.hasPayingCustomers 
      ? this.calculateSalesScoreRevenue(questionnaire)
      : this.calculateSalesScorePreRevenue(questionnaire);
    
    const financingScore = this.calculateFinancingScore(questionnaire);
    const competitiveScore = this.calculateCompetitiveScore(questionnaire);

    const overall = Math.round(
      ((teamScore + productScore + marketScore + salesScore + financingScore + competitiveScore) / 6) * 10
    ) / 10;

    return {
      team: teamScore,
      product: productScore,
      market: marketScore,
      sales: salesScore,
      financing: financingScore,
      competitive: competitiveScore,
      overall
    };
  }

  /**
   * Calculate valuation based on stage and revenue
   */
  static calculateValuation(questionnaire, scores) {
    const { productStage, businessCategory, hasPayingCustomers, currentRevenue, pricingModel } = questionnaire;
    
    let valuationMethod = 'Stage-Based';
    let estimatedValue = 0;
    let revenueMultiple = null;
    let range = { min: 0, max: 0 };

    // Get primary business category
    const primaryCategory = businessCategory && businessCategory.length > 0 
      ? businessCategory[0] 
      : 'Other';

    // Get stage-based valuation
    const stageVal = this.stageValuations[productStage] || this.stageValuations['Idea'];
    
    if (hasPayingCustomers && currentRevenue > 0) {
      // Revenue-based valuation
      valuationMethod = 'Revenue Multiple';
      
      // Annualize revenue based on pricing model
      let annualRevenue = currentRevenue;
      if (pricingModel === 'Monthly Recurring') {
        annualRevenue = currentRevenue * 12;
      } else if (pricingModel === 'Quarterly Recurring') {
        annualRevenue = currentRevenue * 4;
      }
      
      // Get industry multiple
      const multiples = this.industryMultiples[primaryCategory] || this.industryMultiples['Other'];
      revenueMultiple = multiples.avg;
      
      // Adjust multiple based on overall score
      const scoreMultiplier = 0.5 + (scores.overall / 5);
      revenueMultiple *= scoreMultiplier;
      
      estimatedValue = annualRevenue * revenueMultiple;
      range = {
        min: annualRevenue * multiples.min * 0.8,
        max: annualRevenue * multiples.max * 1.2
      };
      
      // Cap by stage
      estimatedValue = Math.min(estimatedValue, stageVal.max);
      range.max = Math.min(range.max, stageVal.max);
      
    } else {
      // Stage-based valuation for pre-revenue
      valuationMethod = 'Stage-Based';
      
      // Adjust by overall score
      const scoreMultiplier = 0.5 + (scores.overall / 5);
      estimatedValue = stageVal.base * scoreMultiplier;
      
      range = {
        min: stageVal.base * 0.5,
        max: stageVal.max
      };
    }

    return {
      estimatedValue: Math.round(estimatedValue),
      valuationMethod,
      valuationRange: {
        min: Math.round(range.min),
        max: Math.round(range.max)
      },
      revenueMultiple: revenueMultiple ? Math.round(revenueMultiple * 10) / 10 : null,
      calculatedAt: new Date()
    };
  }

  /**
   * Format currency in Indian format
   */
  static formatIndianCurrency(amount) {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(2)} Cr`;
    } else if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(2)} L`;
    } else {
      return `₹${amount.toLocaleString('en-IN')}`;
    }
  }

  /**
   * Generate insights based on scores
   */
  static generateInsights(questionnaire, scores) {
    const insights = [];

    // Team insights
    if (scores.team < 3) {
      insights.push({
        category: 'Team',
        type: 'warning',
        message: 'Consider expanding your team with diverse skill sets, especially in areas you lack expertise.'
      });
    } else if (scores.team >= 4) {
      insights.push({
        category: 'Team',
        type: 'strength',
        message: 'Strong team composition with good diversity of skills and experience.'
      });
    }

    // Product insights
    if (scores.product < 3) {
      insights.push({
        category: 'Product',
        type: 'warning',
        message: 'Focus on moving your product to the next stage. Consider accelerating MVP development or beta testing.'
      });
    }

    // Market insights
    if (scores.market < 3) {
      insights.push({
        category: 'Market',
        type: 'warning',
        message: 'Conduct more customer interviews to validate your market assumptions. Aim for 20+ customer conversations.'
      });
    }

    // Sales insights
    if (!questionnaire.hasPayingCustomers) {
      insights.push({
        category: 'Sales',
        type: 'action',
        message: 'Prioritize getting your first paying customer. Even one paying customer validates your business model.'
      });
    } else if (scores.sales >= 4) {
      insights.push({
        category: 'Sales',
        type: 'strength',
        message: 'Strong revenue metrics. Focus on scaling what\'s working and optimizing unit economics.'
      });
    }

    // Financing insights
    if (scores.financing < 3) {
      insights.push({
        category: 'Financing',
        type: 'warning',
        message: 'Consider extending your runway through revenue growth or smaller funding rounds.'
      });
    }

    // Competitive insights
    if (scores.competitive < 3) {
      insights.push({
        category: 'Competitive',
        type: 'action',
        message: 'Strengthen your competitive moat. Document and communicate your unique value proposition clearly.'
      });
    }

    return insights;
  }
}

module.exports = ScoringService;
