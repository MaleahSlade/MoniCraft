// The newsletter keeps the case study layout and editor in either category
export default function usesCaseStudy(project) {
  return project.category === 'webdev' || Boolean(project.newsletter);
}
