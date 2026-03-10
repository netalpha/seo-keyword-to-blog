import os
import sys
import argparse
import requests
import json
import markdown

def get_blog_id(shop_domain, headers):
    url = f"https://{shop_domain}/admin/api/2024-01/blogs.json"
    response = requests.get(url, headers=headers)
    if response.status_code == 200:
        blogs = response.json().get('blogs', [])
        if blogs:
            # Return the first blog by default (usually "News")
            return blogs[0]['id']
        else:
            print("No blogs found in this Shopify store.")
            return None
    else:
        print(f"Error fetching blogs: {response.text}")
        return None

def publish_article(shop_domain, headers, blog_id, title, content_html, meta_description):
    url = f"https://{shop_domain}/admin/api/2024-01/blogs/{blog_id}/articles.json"
    payload = {
        "article": {
            "title": title,
            "body_html": content_html,
            "author": "Automated Publisher",
            "published": False,  # Set to Draft by default for safety
            "metafields": [
                {
                    "namespace": "global",
                    "key": "description_tag",
                    "value": meta_description,
                    "type": "string"
                }
            ] if meta_description else []
        }
    }
    
    response = requests.post(url, headers=headers, json=payload)
    if response.status_code == 201:
        print("Successfully published article!")
        print("Article URL:", response.json()['article'].get('handle', ''))
    else:
        print(f"Error publishing article: {response.text}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Publish a markdown file as a Shopify blog post.")
    parser.add_argument("--title", required=True, help="Title of the blog post.")
    parser.add_argument("--content_file", required=True, help="Path to the markdown file containing the blog content.")
    parser.add_argument("--meta_desc", required=False, help="Meta description for SEO.")
    
    args = parser.parse_args()
    
    shop_domain = os.environ.get("SHOPIFY_STORE_DOMAIN")
    access_token = os.environ.get("SHOPIFY_ACCESS_TOKEN")
    
    if not shop_domain or not access_token:
        print("Error: SHOPIFY_STORE_DOMAIN and SHOPIFY_ACCESS_TOKEN environment variables must be set.")
        sys.exit(1)
        
    try:
        with open(args.content_file, 'r', encoding='utf-8') as f:
            md_content = f.read()
    except Exception as e:
        print(f"Error reading {args.content_file}: {e}")
        sys.exit(1)
        
    # Convert markdown to HTML since Shopify's body_html expects HTML
    content_html = markdown.markdown(md_content, extensions=['tables', 'fenced_code'])
    
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token
    }
    
    blog_id = get_blog_id(shop_domain, headers)
    if blog_id:
        print(f"Publishing to blog ID: {blog_id}...")
        publish_article(shop_domain, headers, blog_id, args.title, content_html, args.meta_desc)
    else:
        print("Failed to publish due to missing blog ID.")
