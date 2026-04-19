import axios from 'axios';

// The PRD requests using https://dummyjson.com/products as mock job listings
// We will fetch these products and map them structurally into our "Job Application" format
export const fetchMockJobs = async () => {
  try {
    const response = await axios.get('https://dummyjson.com/products?limit=15');
    const products = response.data.products;
    
    // Map products to the Application Data Model format required by the PRD
    return products.map((item, index) => {
      // Create some variation for mock display
      const statuses = ['Applied', 'Interviewing', 'Offer', 'Rejected'];
      const platforms = ['LinkedIn', 'Company Website', 'Referral', 'Indeed'];
      
      const status = statuses[index % statuses.length];
      const platform = platforms[index % platforms.length];
      
      // Calculate dates
      const appliedDate = new Date();
      appliedDate.setDate(appliedDate.getDate() - (index * 2)); // Spread out over past month
      
      let interviewDate = null;
      if (status === 'Interviewing' || status === 'Offer') {
        interviewDate = new Date();
        interviewDate.setDate(interviewDate.getDate() + (index % 5) + 1); // Future dates
      }
      
      return {
        id: `mock-${item.id}`,
        company: item.brand || 'Tech Corp Inc',
        role: item.title, // using product title as role for dummy data
        location: index % 2 === 0 ? 'Remote' : 'On-site',
        salary: item.price * 1000, // fake salary
        platform,
        status,
        appliedDate: appliedDate.toISOString().split('T')[0],
        interviewDate: interviewDate ? interviewDate.toISOString().split('T')[0] : '',
        notes: item.description,
        bookmarked: index % 3 === 0
      };
    });
  } catch (error) {
    console.error("Error fetching mock jobs:", error);
    return [];
  }
};
