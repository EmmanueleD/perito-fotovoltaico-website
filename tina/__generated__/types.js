export function gql(strings, ...args) {
  let str = "";
  strings.forEach((string, i) => {
    str += string + (args[i] || "");
  });
  return str;
}
export const PagePartsFragmentDoc = gql`
    fragment PageParts on Page {
  __typename
  title
  seoTitle
  seoDescription
  shareImage
  noIndex
  blocks {
    __typename
    ... on PageBlocksIntro {
      title
      body
      image
      imageAlt
      links {
        __typename
        label
        target
        url
      }
      layout
      id
      background
      spacing
    }
    ... on PageBlocksText {
      title
      body
      layout
      id
      background
      spacing
    }
    ... on PageBlocksImageText {
      title
      body
      image
      imageAlt
      links {
        __typename
        label
        target
        url
      }
      layout
      id
      background
      spacing
    }
    ... on PageBlocksCards {
      title
      body
      columns
      items {
        __typename
        title
        body
        image
        imageAlt
        icon
        link {
          __typename
          label
          url
        }
      }
      id
      background
      spacing
    }
    ... on PageBlocksPoints {
      title
      body
      layout
      items {
        __typename
        title
        body
      }
      id
      background
      spacing
    }
    ... on PageBlocksFaq {
      title
      items {
        __typename
        title
        body
      }
      id
      background
      spacing
    }
    ... on PageBlocksCta {
      title
      body
      links {
        __typename
        label
        target
        url
      }
      layout
      id
      background
      spacing
    }
    ... on PageBlocksContacts {
      title
      body
      visibleFields
      showMap
      id
      background
      spacing
    }
  }
  slug
}
    `;
export const SitePartsFragmentDoc = gql`
    fragment SiteParts on Site {
  __typename
  name
  logo
  tagline
  email
  phone
  address
  workingHours
  mapUrl
  navigation {
    __typename
    label
    url
  }
  footerLinks {
    __typename
    label
    url
  }
  socials {
    __typename
    label
    url
  }
  seoTitle
  seoDescription
  shareImage
}
    `;
export const ThemePartsFragmentDoc = gql`
    fragment ThemeParts on Theme {
  __typename
  brand
  accent
  background
  surface
  text
  secondaryText
  headingFont
  bodyFont
  baseSize
  headingScale
  spacingUnit
  sectionSpacing
  cardRadius
  buttonRadius
  contentWidth
}
    `;
export const HomepagePartsFragmentDoc = gql`
    fragment HomepageParts on Homepage {
  __typename
  title
  seoTitle
  seoDescription
  shareImage
  noIndex
  blocks {
    __typename
    ... on HomepageBlocksIntro {
      title
      body
      image
      imageAlt
      links {
        __typename
        label
        target
        url
      }
      layout
      id
      background
      spacing
    }
    ... on HomepageBlocksText {
      title
      body
      layout
      id
      background
      spacing
    }
    ... on HomepageBlocksImageText {
      title
      body
      image
      imageAlt
      links {
        __typename
        label
        target
        url
      }
      layout
      id
      background
      spacing
    }
    ... on HomepageBlocksCards {
      title
      body
      columns
      items {
        __typename
        title
        body
        image
        imageAlt
        icon
        link {
          __typename
          label
          url
        }
      }
      id
      background
      spacing
    }
    ... on HomepageBlocksPoints {
      title
      body
      layout
      items {
        __typename
        title
        body
      }
      id
      background
      spacing
    }
    ... on HomepageBlocksFaq {
      title
      items {
        __typename
        title
        body
      }
      id
      background
      spacing
    }
    ... on HomepageBlocksCta {
      title
      body
      links {
        __typename
        label
        target
        url
      }
      layout
      id
      background
      spacing
    }
    ... on HomepageBlocksContacts {
      title
      body
      visibleFields
      showMap
      id
      background
      spacing
    }
  }
}
    `;
export const PostPartsFragmentDoc = gql`
    fragment PostParts on Post {
  __typename
  title
  tags
  date
  excerpt
  coverImage
  body
}
    `;
export const PageDocument = gql`
    query page($relativePath: String!) {
  page(relativePath: $relativePath) {
    ... on Document {
      _sys {
        filename
        basename
        hasReferences
        breadcrumbs
        path
        relativePath
        extension
      }
      id
    }
    ...PageParts
  }
}
    ${PagePartsFragmentDoc}`;
export const PageConnectionDocument = gql`
    query pageConnection($before: String, $after: String, $first: Float, $last: Float, $sort: String, $filter: PageFilter) {
  pageConnection(
    before: $before
    after: $after
    first: $first
    last: $last
    sort: $sort
    filter: $filter
  ) {
    pageInfo {
      hasPreviousPage
      hasNextPage
      startCursor
      endCursor
    }
    totalCount
    edges {
      cursor
      node {
        ... on Document {
          _sys {
            filename
            basename
            hasReferences
            breadcrumbs
            path
            relativePath
            extension
          }
          id
        }
        ...PageParts
      }
    }
  }
}
    ${PagePartsFragmentDoc}`;
export const SiteDocument = gql`
    query site($relativePath: String!) {
  site(relativePath: $relativePath) {
    ... on Document {
      _sys {
        filename
        basename
        hasReferences
        breadcrumbs
        path
        relativePath
        extension
      }
      id
    }
    ...SiteParts
  }
}
    ${SitePartsFragmentDoc}`;
export const SiteConnectionDocument = gql`
    query siteConnection($before: String, $after: String, $first: Float, $last: Float, $sort: String, $filter: SiteFilter) {
  siteConnection(
    before: $before
    after: $after
    first: $first
    last: $last
    sort: $sort
    filter: $filter
  ) {
    pageInfo {
      hasPreviousPage
      hasNextPage
      startCursor
      endCursor
    }
    totalCount
    edges {
      cursor
      node {
        ... on Document {
          _sys {
            filename
            basename
            hasReferences
            breadcrumbs
            path
            relativePath
            extension
          }
          id
        }
        ...SiteParts
      }
    }
  }
}
    ${SitePartsFragmentDoc}`;
export const ThemeDocument = gql`
    query theme($relativePath: String!) {
  theme(relativePath: $relativePath) {
    ... on Document {
      _sys {
        filename
        basename
        hasReferences
        breadcrumbs
        path
        relativePath
        extension
      }
      id
    }
    ...ThemeParts
  }
}
    ${ThemePartsFragmentDoc}`;
export const ThemeConnectionDocument = gql`
    query themeConnection($before: String, $after: String, $first: Float, $last: Float, $sort: String, $filter: ThemeFilter) {
  themeConnection(
    before: $before
    after: $after
    first: $first
    last: $last
    sort: $sort
    filter: $filter
  ) {
    pageInfo {
      hasPreviousPage
      hasNextPage
      startCursor
      endCursor
    }
    totalCount
    edges {
      cursor
      node {
        ... on Document {
          _sys {
            filename
            basename
            hasReferences
            breadcrumbs
            path
            relativePath
            extension
          }
          id
        }
        ...ThemeParts
      }
    }
  }
}
    ${ThemePartsFragmentDoc}`;
export const HomepageDocument = gql`
    query homepage($relativePath: String!) {
  homepage(relativePath: $relativePath) {
    ... on Document {
      _sys {
        filename
        basename
        hasReferences
        breadcrumbs
        path
        relativePath
        extension
      }
      id
    }
    ...HomepageParts
  }
}
    ${HomepagePartsFragmentDoc}`;
export const HomepageConnectionDocument = gql`
    query homepageConnection($before: String, $after: String, $first: Float, $last: Float, $sort: String, $filter: HomepageFilter) {
  homepageConnection(
    before: $before
    after: $after
    first: $first
    last: $last
    sort: $sort
    filter: $filter
  ) {
    pageInfo {
      hasPreviousPage
      hasNextPage
      startCursor
      endCursor
    }
    totalCount
    edges {
      cursor
      node {
        ... on Document {
          _sys {
            filename
            basename
            hasReferences
            breadcrumbs
            path
            relativePath
            extension
          }
          id
        }
        ...HomepageParts
      }
    }
  }
}
    ${HomepagePartsFragmentDoc}`;
export const PostDocument = gql`
    query post($relativePath: String!) {
  post(relativePath: $relativePath) {
    ... on Document {
      _sys {
        filename
        basename
        hasReferences
        breadcrumbs
        path
        relativePath
        extension
      }
      id
    }
    ...PostParts
  }
}
    ${PostPartsFragmentDoc}`;
export const PostConnectionDocument = gql`
    query postConnection($before: String, $after: String, $first: Float, $last: Float, $sort: String, $filter: PostFilter) {
  postConnection(
    before: $before
    after: $after
    first: $first
    last: $last
    sort: $sort
    filter: $filter
  ) {
    pageInfo {
      hasPreviousPage
      hasNextPage
      startCursor
      endCursor
    }
    totalCount
    edges {
      cursor
      node {
        ... on Document {
          _sys {
            filename
            basename
            hasReferences
            breadcrumbs
            path
            relativePath
            extension
          }
          id
        }
        ...PostParts
      }
    }
  }
}
    ${PostPartsFragmentDoc}`;
export function getSdk(requester) {
  return {
    page(variables, options) {
      return requester(PageDocument, variables, options);
    },
    pageConnection(variables, options) {
      return requester(PageConnectionDocument, variables, options);
    },
    site(variables, options) {
      return requester(SiteDocument, variables, options);
    },
    siteConnection(variables, options) {
      return requester(SiteConnectionDocument, variables, options);
    },
    theme(variables, options) {
      return requester(ThemeDocument, variables, options);
    },
    themeConnection(variables, options) {
      return requester(ThemeConnectionDocument, variables, options);
    },
    homepage(variables, options) {
      return requester(HomepageDocument, variables, options);
    },
    homepageConnection(variables, options) {
      return requester(HomepageConnectionDocument, variables, options);
    },
    post(variables, options) {
      return requester(PostDocument, variables, options);
    },
    postConnection(variables, options) {
      return requester(PostConnectionDocument, variables, options);
    }
  };
}
import { createClient } from "tinacms/dist/client";
const generateRequester = (client) => {
  const requester = async (doc, vars, options) => {
    let url = client.apiUrl;
    if (options?.branch) {
      const index = client.apiUrl.lastIndexOf("/");
      url = client.apiUrl.substring(0, index + 1) + options.branch;
    }
    const data = await client.request({
      query: doc,
      variables: vars,
      url
    }, options);
    return { data: data?.data, errors: data?.errors, query: doc, variables: vars || {} };
  };
  return requester;
};
export const ExperimentalGetTinaClient = () => getSdk(
  generateRequester(
    createClient({
      url: "http://localhost:4001/graphql",
      queries
    })
  )
);
export const queries = (client) => {
  const requester = generateRequester(client);
  return getSdk(requester);
};
